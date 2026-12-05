/* Medição e anúncios (só carregam com o consentimento do visitante).
   Preencha "ga4" e "metaPixel" em assets/config.js. Vazio = nada é carregado e o aviso não aparece. */
(function(){
  var C=window.SITE_CONFIG||{}, GA=(C.ga4||"").trim(), GTM=(C.gtm||"").trim(), PX=(C.metaPixel||"").trim(), KEY="sd-cookies";
  if(!GA&&!PX&&!GTM) return;
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function set(v){try{localStorage.setItem(KEY,v)}catch(e){}}
  var loaded=false;
  function load(){
    if(loaded) return; loaded=true;
    if(GTM){
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id="+encodeURIComponent(i);f.parentNode.insertBefore(j,f)})(window,document,"script","dataLayer",GTM);
    }
    if(GA){
      var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(GA);document.head.appendChild(s);
      window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
      gtag("js",new Date());gtag("config",GA,{anonymize_ip:true});
    }
    if(PX){
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
      fbq("init",PX);fbq("track","PageView");
    }
  }
  document.addEventListener("click",function(ev){
    if(get()!=="yes") return;
    var a=ev.target.closest&&ev.target.closest("a"); if(!a) return;
    var wa=a.hasAttribute("data-wa")||/wa\.me|whatsapp/.test(a.href||""), tel=/^tel:/.test(a.getAttribute("href")||"");
    if(!wa&&!tel) return;
    if(GTM){window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:wa?"whatsapp_click":"phone_click"})}
    if(window.gtag) gtag("event",wa?"whatsapp_click":"phone_click");
    if(window.fbq) fbq("track","Contact");
  },true);
  function close(b){if(b&&b.parentNode) b.parentNode.removeChild(b)}
  function banner(){
    var b=document.createElement("div");b.className="ck";b.setAttribute("role","dialog");b.setAttribute("aria-label","Preferências de cookies");
    b.innerHTML='<p>Usamos cookies de medição (Google Analytics) e de anúncios (Pixel da Meta) para entender as visitas e mostrar anúncios do Studio Dayenu. Você pode recusar sem perder nada no site. Veja a <a href="'+(window.SD_PRIV||"privacidade/index.html")+'">política de privacidade</a>.</p><div><button type="button" class="ck-no">Recusar</button><button type="button" class="ck-yes">Aceitar</button></div>';
    b.querySelector(".ck-yes").onclick=function(){set("yes");load();close(b)};
    b.querySelector(".ck-no").onclick=function(){set("no");close(b)};
    document.body.appendChild(b);
  }
  var v=get();
  if(v==="yes") load(); else if(v!=="no") banner();
  document.addEventListener("click",function(ev){
    var l=ev.target.closest&&ev.target.closest("[data-cookie-prefs]"); if(!l) return;
    ev.preventDefault();set("");if(!document.querySelector(".ck")) banner();
  });
})();
