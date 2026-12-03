try{document.documentElement.dataset.theme=localStorage.getItem("stats:theme")==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}
if(window.top!==window.self){document.documentElement.style.display="none"}
