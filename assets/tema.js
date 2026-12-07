/* Tema elegido en «Mi mesa» de la app, antes de pintar (sin parpadeo). Solo lee. Va sin defer en <head>. */
try{var v=JSON.parse(localStorage.getItem("tsapc:v2")),t=v&&v.personal&&v.personal.prefs&&v.personal.prefs.tema;if(t==="papel"||t==="noche")document.documentElement.setAttribute("data-theme",t)}catch(e){}
