(() => {
  const cfg = window.WEDDING_CONFIG || {};
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toast = message => {
    const el=$("#toast"); el.textContent=message; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2600);
  };

  // Couple-specific content is populated from js/config.js.
  $$("[data-couple]").forEach(el=>{
    const parts=(cfg.couple||"Emilio & Tashenica").split("&");
    el.innerHTML=`${(parts[0]||"").trim()} <i>&</i> ${(parts[1]||"").trim()}`;
  });
  $$("[data-initials]").forEach(el=>el.innerHTML=(cfg.initials||"E & T").replace("&","<i>&</i>"));
  $$("[data-wedding-date]").forEach(el=>el.textContent=cfg.date||"05 DECEMBER 2026");
  $$("[data-year]").forEach(el=>el.textContent=cfg.year||new Date().getFullYear());
  if(cfg.story) $("[data-story-copy]").textContent=cfg.story;

  // Elegant loader, then reveal the welcome screen.
  const loader=$("#loader");
  window.addEventListener("load",()=>setTimeout(()=>{loader.classList.add("done");document.body.classList.remove("is-loading");setTimeout(()=>loader.remove(),900)},1150));
  // Fallback for local previews where load has already fired.
  if(document.readyState==="complete") setTimeout(()=>{loader.classList.add("done");document.body.classList.remove("is-loading");setTimeout(()=>loader.remove(),900)},1150);

  const intro=$("#intro"), header=$("#header");
  $("#enterExperience").addEventListener("click",()=>{
    intro.classList.add("exit");header.classList.add("visible");
    setTimeout(()=>intro.remove(),1300);
    const heroImage=$(".hero-image");setTimeout(()=>heroImage.classList.add("revealed"),150);
    $$(".reveal-up").forEach(el=>revealObserver.observe(el));
    window.scrollTo({top:0,behavior:reduceMotion?"auto":"smooth"});
    startSound(false);
  });

  // Navigation drawer.
  const menu=$("#menu"),shade=$("#menuShade");
  const closeMenu=()=>{menu.classList.remove("open");shade.classList.remove("open");menu.setAttribute("aria-hidden","true")};
  $("#menuToggle").addEventListener("click",()=>{menu.classList.add("open");shade.classList.add("open");menu.setAttribute("aria-hidden","false")});
  $("#menuClose").addEventListener("click",closeMenu);shade.addEventListener("click",closeMenu);
  $$("#menu a").forEach(a=>a.addEventListener("click",closeMenu));

  // Start muted for browser autoplay, then unmute on the first experience interaction.
  const audio=$("#weddingAudio"),sound=$("#soundToggle");
  audio.src=cfg.audioPath||"assets/audio/your-wedding-song.mp3";
  const setSoundState=on=>{
    sound.classList.toggle("playing",on);
    sound.setAttribute("aria-pressed",String(on));
    $("#soundStatus").textContent=on?"SOUND ON":"SOUND OFF";
  };
  const startSound=async(showError=true)=>{
    audio.muted=false;
    try{
      await audio.play();
      setSoundState(true);
      return true;
    }catch{
      setSoundState(false);
      if(showError)toast("Add your MP3 to assets/music to enable the soundtrack.");
      return false;
    }
  };
  const pauseSound=()=>{audio.pause();setSoundState(false)};
  sound.addEventListener("click",()=>{
    if(!audio.paused&&!audio.muted)pauseSound();
    else startSound();
  });
  // Muted autoplay is permitted by browsers; entering the experience unmutes it.
  audio.muted=true;
  audio.play().catch(()=>{});
  let resumeAfterVisibility=false;
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      resumeAfterVisibility=!audio.paused;
      audio.pause();
    }else if(resumeAfterVisibility){
      resumeAfterVisibility=false;
      audio.play().then(()=>setSoundState(!audio.muted)).catch(()=>setSoundState(false));
    }
  });

  // Scroll reveals and timeline progression.
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("in-view");revealObserver.unobserve(entry.target)}
  }),{threshold:.14});
  $$(".reveal-up,.timeline-event").forEach(el=>revealObserver.observe(el));
  const imageObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("revealed");imageObserver.unobserve(entry.target)}
  }),{threshold:.18});
  $$(".reveal-image,.hero-image").forEach(el=>imageObserver.observe(el));

  // Scroll progress and subtle depth movement.
  let ticking=false;
  const updateScroll=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    $("#scrollProgress").style.width=(max>0?scrollY/max*100:0)+"%";
    const hero=$("[data-parallax]");
    if(hero && !reduceMotion && innerWidth>850) hero.style.transform=`translate3d(0,${Math.min(scrollY*.055,65)}px,0)`;
    header.classList.toggle("scrolled",scrollY>20);
    ticking=false;
  };
  addEventListener("scroll",()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true}},{passive:true});

  // Gallery lightbox.
  const cards=$$(".gallery-card"),lightbox=$("#lightbox"),lightboxImage=$("#lightboxImage");
  let currentGallery=0,currentImage=0;
  const galleryImages=index=>{
    const configured=cfg.gallerySections?.[index]?.images;
    if(configured?.length)return configured;
    const img=$("img",cards[index]);
    return [{src:img.src,alt:img.alt,caption:cards[index].innerText.trim()}];
  };
  const showImage=i=>{
    const images=galleryImages(currentGallery);
    currentImage=(i+images.length)%images.length;
    const image=images[currentImage];
    lightboxImage.src=image.src;
    lightboxImage.alt=image.alt||cfg.gallerySections?.[currentGallery]?.title||"Wedding photograph";
    $("#lightboxCaption").textContent=image.caption||cfg.gallerySections?.[currentGallery]?.title||"Wedding photograph";
  };
  const openLightbox=i=>{currentGallery=i;currentImage=0;showImage(0);lightbox.classList.add("open");lightbox.setAttribute("aria-hidden","false");document.body.style.overflow="hidden"};
  const closeLightbox=()=>{lightbox.classList.remove("open");lightbox.setAttribute("aria-hidden","true");document.body.style.overflow=""};
  cards.forEach((card,i)=>card.addEventListener("click",()=>openLightbox(i)));
  $("#lightboxClose").addEventListener("click",closeLightbox);
  $("#lightboxPrev").addEventListener("click",()=>showImage(currentImage-1));
  $("#lightboxNext").addEventListener("click",()=>showImage(currentImage+1));
  lightbox.addEventListener("click",e=>{if(e.target===lightbox)closeLightbox()});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){closeLightbox();closeMenu()}
    if(lightbox.classList.contains("open")&&e.key==="ArrowRight")showImage(currentImage+1);
    if(lightbox.classList.contains("open")&&e.key==="ArrowLeft")showImage(currentImage-1);
  });
  let touchStart=0;
  lightbox.addEventListener("touchstart",e=>touchStart=e.changedTouches[0].screenX,{passive:true});
  lightbox.addEventListener("touchend",e=>{const dx=e.changedTouches[0].screenX-touchStart;if(Math.abs(dx)>45)showImage(currentImage+(dx<0?1:-1))},{passive:true});

  // Guestbook demo: local to this browser only. Connect a database for shared posts.
  const key="our-forever-memory-wall";
  const addMemory=(name,message,save=true)=>{
    const card=document.createElement("article");card.className="memory-note";
    const label=document.createElement("span");label.textContent="A MEMORY TO KEEP";
    const quote=document.createElement("p");quote.textContent=`“${message}”`;
    const author=document.createElement("small");author.textContent=`— ${name}`;
    card.append(label,quote,author);$("#memoryBoard").prepend(card);
    if(save){let list=[];try{list=JSON.parse(localStorage.getItem(key)||"[]")}catch{}list.unshift({name,message});localStorage.setItem(key,JSON.stringify(list.slice(0,30)))}
  };
  try{JSON.parse(localStorage.getItem(key)||"[]").forEach(m=>addMemory(m.name,m.message,false))}catch{}
  $("#memoryForm").addEventListener("submit",e=>{
    e.preventDefault();const name=$("#guestName").value.trim(),message=$("#guestMessage").value.trim();
    if(!name||!message)return;addMemory(name,message);e.target.reset();toast("Your memory has been added on this device.");
  });

  // Native share on mobile, clipboard fallback elsewhere.
  const copyLink=async text=>{
    if(navigator.clipboard&&window.isSecureContext){
      await navigator.clipboard.writeText(text);
      return;
    }
    const field=document.createElement("textarea");
    field.value=text;
    field.setAttribute("readonly","");
    field.style.position="fixed";
    field.style.opacity="0";
    document.body.append(field);
    field.select();
    field.setSelectionRange(0,text.length);
    const copied=document.execCommand("copy");
    field.remove();
    if(!copied)throw new Error("Copy failed");
  };
  $("#shareButton").addEventListener("click",async()=>{
    const data={title:`${cfg.couple||"The Couple"} — Our Forever`,text:"Step into our wedding memories.",url:location.href};
    try{
      if(navigator.share)await navigator.share(data);
      else{await copyLink(location.href);toast("Website link copied.");}
    }catch(e){
      if(e.name==="AbortError")return;
      try{await copyLink(location.href);toast("Website link copied.");}
      catch{toast("Unable to share right now.");}
    }
  });

  // Optional desktop cursor treatment; never enabled on touch screens.
  if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!reduceMotion){
    document.body.classList.add("custom-cursor");const cursor=$("#cursor");
    addEventListener("mousemove",e=>{cursor.style.left=e.clientX+"px";cursor.style.top=e.clientY+"px";cursor.classList.add("active")},{passive:true});
    addEventListener("mouseout",e=>{if(!e.relatedTarget)cursor.classList.remove("active")});
    $$(".gallery-card,button,a").forEach(el=>{
      el.addEventListener("mouseenter",()=>{cursor.classList.add("viewing");cursor.querySelector("span").textContent=el.classList.contains("gallery-card")?"VIEW":"OPEN"});
      el.addEventListener("mouseleave",()=>{cursor.classList.remove("viewing");cursor.querySelector("span").textContent="VIEW"});
    });
  }
})();