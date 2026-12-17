(() => {
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-nav]');
  if (menuBtn && nav) {
    const close = () => { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded','false'); menuBtn.textContent='☰'; };
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded',String(open)); menuBtn.textContent=open?'×':'☰';
    });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
    document.addEventListener('keydown',e=>{if(e.key==='Escape') close();});
  }
  document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
  const top = document.querySelector('[data-back-top]');
  if (top) {
    const onScroll=()=>top.classList.toggle('visible',window.scrollY>500);
    document.addEventListener('scroll',onScroll,{passive:true}); onScroll();
    top.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
  }
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const ob = new IntersectionObserver(items=>items.forEach(item=>{
      if(item.isIntersecting){item.target.classList.add('visible');ob.unobserve(item.target);}
    }), {threshold:.09}); reveals.forEach(el=>ob.observe(el));
  } else reveals.forEach(el=>el.classList.add('visible'));
  // Portfolio category filter: categories describe photo subjects only (not unverified projects).
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const items = [...document.querySelectorAll('[data-gallery-item]')];
  const empty = document.querySelector('[data-empty]');
  const setFilter = category => {
    buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===category)));
    let visible=0;
    items.forEach(item=>{const show=category==='all'||item.dataset.category===category;item.hidden=!show;if(show)visible++;});
    if(empty) empty.classList.toggle('is-visible',visible===0);
  };
  buttons.forEach(button=>button.addEventListener('click',()=>setFilter(button.dataset.filter)));
  if(buttons.length) {
    const params = new URLSearchParams(location.search);
    const initial = params.get('kategori') || 'all';
    setFilter(buttons.some(b=>b.dataset.filter===initial)?initial:'all');
  }
  // Accessible lightbox (does not load network resources).
  const modal=document.querySelector('[data-lightbox]');
  if(modal){
    const img=modal.querySelector('[data-lightbox-image]');
    const caption=modal.querySelector('[data-lightbox-caption]');
    const triggers=[...document.querySelectorAll('[data-lightbox-src]')];
    let current=-1,lastFocus=null;
    const moveTo = (index, step = 0) => {
      const visible = triggers.map((t, i) => i).filter(i => !triggers[i].closest('[data-gallery-item]')?.hidden);
      if (!visible.length) return -1;
      if (!step) return visible.includes(index) ? index : visible[0];
      const position = visible.indexOf(current);
      return visible[(position + step + visible.length) % visible.length];
    };
    const open=(index, step=0)=>{
      current=moveTo(index,step);
      if(current<0)return;
      const t=triggers[current];img.src=t.dataset.lightboxSrc;img.alt=t.dataset.lightboxAlt||'';
      caption.textContent=t.dataset.lightboxCaption||'Cuplikan galeri Semasa Momen';
      if(!modal.classList.contains('open')) lastFocus=document.activeElement;
      modal.classList.add('open');document.body.classList.add('no-scroll');
      modal.querySelector('[data-close]').focus();
    };
    const close=()=>{modal.classList.remove('open');document.body.classList.remove('no-scroll');img.removeAttribute('src');lastFocus?.focus();};
    triggers.forEach((t,index)=>t.addEventListener('click',()=>open(index)));
    modal.querySelector('[data-close]').addEventListener('click',close);
    modal.querySelector('[data-prev]').addEventListener('click',()=>open(current,-1));
    modal.querySelector('[data-next]').addEventListener('click',()=>open(current,1));
    modal.addEventListener('click',e=>{if(e.target===modal)close();});
    document.addEventListener('keydown',e=>{
      if(!modal.classList.contains('open'))return;
      if(e.key==='Escape')close();
      if(e.key==='ArrowRight')open(current,1);
      if(e.key==='ArrowLeft')open(current,-1);
      if(e.key==='Tab'){
        const controls=[...modal.querySelectorAll('button')];
        const a=controls.indexOf(document.activeElement);
        if(e.shiftKey&&a===0){e.preventDefault();controls.at(-1).focus();}
        else if(!e.shiftKey&&a===controls.length-1){e.preventDefault();controls[0].focus();}
      }
    });
  }
})();