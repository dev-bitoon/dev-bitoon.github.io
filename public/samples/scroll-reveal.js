// Shared by the standalone sample sites. Keep the first screen visible.
(() => {
  if (!('IntersectionObserver' in window)) return
  const site = document.currentScript.dataset.site
  const selectors = {
    shadeform: '.heading, .service, .film-table, .shades, .comparison, .gallery-copy, .voices figure, .step, .answers details, .quote-intro, .quote-form, .studio-info, .map',
    norvane: '.progress h2, .progress h2 + p, .slider, .white h2, .start, .sum, .ice h2, .clock, .split p, .room h2, .room li, .asks img, .answers details, .book-copy, #booking',
    velmora: '.block h2, .filters, .showroom > *, #collection .note, .columns article, .spot .wrap, #faq details, #visit p, #visit form, footer',
    halfpast: '.band h2, .why > img, .why .text, .train-head .text, .train li, .hour li, .hour-end, .asks fieldset, .result, .floor h2, .floor li, .prices li, .prices-end, .asked > div, .visit > img, .visit-copy > h2, .visit-copy > form',
    tarnhald: '.making h2, .making .lede, .steps li, .stages-art, .heat h2, .heat-head p, .heat-art, .heats li, .shapes-head > *, .tile, .build h2, .preview-col, #order fieldset, .fields, .care h2, .care-list li, .care-art, .asked-head, .answers details',
    aubrell: 'main section:not(.hero):not(.page-head):not(.detail-head):not(.gallery-wrap) h2, .cards > li, .includes > li, .show-head .tabs, .area-photo, .area-list > li, .stats > li, .tl-photo, .timeline > details, .faq-list > details, .faq-photo, .book-copy > p, .book-card, .book-photo, .close-copy > p, .close-copy > .button, .close-photo, .posts > li, .lead-post, .wide-photo img, .rules li, .office > *, .agents > li, .facts, .detail-copy > :not(.facts), .prose > *',
    promptyard: 'main .sec h2, .close h2, .close p, .close .button, .lcard, .split .code-card, .points > li, .steps3 > li, .faq-list > details, .faq-side p, .plans > li, .detail-main > *',
    spindle: 'main .sec h2, .sec-head .text-link, .stagger > li, .rack.four > li, .stat-row > li, .grade-row > li, .ev-row > li, .ev-list > li, .steps4 > li, .guide > li, .man-side, .sell-pic, .tracks > li, .est, .est-out, .mini-steps > li, .form-card',
    ostrand: 'main section:not(.hero):not(.page-head):not(.product) h2, .grid > li, .cat-list > li, .band-copy > p, .band-copy > a, .mat-cards > li, .facts > li, .wall > div, .statement-pic, .big-grey, .statement .button, .faq-list > details, .faq-side p, .close-copy > p, .close-copy > .button, .story-pic, .story-copy > p, .story-copy > a, .steps > li, .process-pic, .wide-photo img',
    brackwell: 'main .sec h2, .facts > li, .story-pic, .story-copy > p, .story-copy > a, .cloth-pic, .cloth-list > li, .grid > li, .worn-copy > p, .wall > figure, .steps > li, .repairs-pic, .faq-side > p, .faq-list > details, .close-copy > p, .close-copy > .button, .promo',
    mossgate: 'main .sec h2, .sec-head > p, .sec-head .text-link, .story-copy p, .cards-home > li, .grid-cats > li, .others > li, .visit-strip, .steps > li, .faq-side p, .close-copy > p, .close-copy > .button',
    heritage: 'main section:not(.hero) h2, main .grid > article, #festivals a.group, #towns-heading + ul, [aria-labelledby="about-heading"] h2 + *, footer .grid > *'
  }
  const selector = selectors[site]
  const observer = new IntersectionObserver(entries => {
    for (const {target,intersectionRatio} of entries) {
      if (intersectionRatio < .1) continue
      observer.unobserve(target)
      // Adjacent cards stagger together and restart at the next responsive row.
      let delay = 0
      let sibling = target.previousElementSibling
      while (sibling?.matches(selector) && sibling.offsetTop === target.offsetTop && sibling.offsetWidth) {
        delay += 100
        sibling = sibling.previousElementSibling
      }
      target.style.setProperty('--reveal-delay', delay + 'ms')
      target.classList.add('sample-arrived')
    }
  }, {threshold:.1, rootMargin:'0px 0px -40px 0px'})

  function register(element) {
    if (element.classList.contains('sample-arrived')) return
    element.classList.add('sample-reveal')
    observer.observe(element)
  }
  document.querySelectorAll(selector).forEach(register)

  // Nuxt replaces pages and filtered cards without reloading the document.
  if (site === 'heritage') {
    new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (node.nodeType !== 1) continue
          observer.unobserve(node)
          node.querySelectorAll('.sample-reveal').forEach(el => observer.unobserve(el))
        }
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue
          if (node.matches(selector)) register(node)
          node.querySelectorAll(selector).forEach(register)
        }
      }
    }).observe(document.querySelector('#__nuxt'), {childList:true, subtree:true})
  }
})()
