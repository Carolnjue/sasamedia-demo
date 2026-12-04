/* Heroes fit the screen: height of the top bar + header, measured on load and resize */
(function(){function m(){var h=document.getElementById('zp-hdr'),mn=document.querySelector('main');if(!h||!mn)return;var y=Math.max(mn.getBoundingClientRect().top+window.scrollY,h.offsetHeight+((document.getElementById('zp-top')||{}).offsetHeight||0));if(y>40)document.documentElement.style.setProperty('--sm-top',Math.round(y)+'px');}
m();window.addEventListener('resize',m);window.addEventListener('load',m);})();
