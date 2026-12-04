// The first quiz screen can be displayed without waiting for React or workspace CSS.
// Only the trusted, generated Vite asset filename is passed to this template.
export function renderQuizShell(heroUrl: string): string {
  return `<div id="quiz-first-paint">
<style>
html,body{margin:0;padding:0}
#quiz-first-paint{min-height:100vh;background:#fff8fa;color:#35152e;font-family:"Plus Jakarta Sans",system-ui,sans-serif;box-sizing:border-box}
#quiz-first-paint *{box-sizing:border-box}
#quiz-first-paint header{background:white;border-bottom:1px solid #edd0dc}
#quiz-first-paint nav{height:56px;max-width:1024px;margin:auto;padding:0 16px;display:flex;align-items:center;justify-content:space-between}
#quiz-first-paint a{color:#a71951;font-weight:700;font-size:20px;text-decoration:none;font-family:Fraunces,Georgia,serif}
#quiz-first-paint main{max-width:512px;margin:auto;padding:28px 16px}
#quiz-first-paint section{border:1px solid #edd0dc;border-radius:24px;background:white;padding:20px;text-align:center;box-shadow:0 1px 2px #0000000d}
#quiz-first-paint img{display:block;width:100%;height:auto;aspect-ratio:2/1;object-fit:cover;border-radius:16px}
#quiz-first-paint h1{font:700 30px/1.2 Fraunces,Georgia,serif;margin:20px 0 0}
#quiz-first-paint p{font-size:16px;line-height:1.625;margin:12px 0 0;color:#604858}
#quiz-first-paint button{font:inherit;cursor:pointer}
#quiz-first-paint [data-quiz-start]{width:100%;min-height:52px;margin-top:20px;display:flex;align-items:center;justify-content:center;gap:8px;position:relative;overflow:hidden;border:0;border-radius:12px;background:#b91d59;color:white;font-weight:700;padding:12px 16px}
#quiz-first-paint [data-quiz-start]::after{content:"";position:absolute;inset:0;width:33%;background:linear-gradient(90deg,transparent,#ffffff66,transparent);transform:translateX(-150%) skewX(-20deg);animation:quiz-shell-shine 2.8s ease-in-out infinite;pointer-events:none}
@keyframes quiz-shell-shine{0%,12%{transform:translateX(-150%) skewX(-20deg)}62%,100%{transform:translateX(460%) skewX(-20deg)}}
#quiz-first-paint [data-quiz-sound],#quiz-first-paint [data-quiz-privacy]{min-height:44px;background:transparent;border:0;color:#8e194b;font-size:14px;font-weight:600}
#quiz-first-paint footer{text-align:center;padding:0 16px 24px}
#quiz-first-paint [data-quiz-privacy]{font-size:12px;text-decoration:underline;color:#604858}
#quiz-first-paint button:disabled{opacity:.7;cursor:wait}
@media(min-width:640px){#quiz-first-paint main{padding:44px 16px}#quiz-first-paint section{padding:28px}#quiz-first-paint nav{padding:0 32px}}
@media(prefers-reduced-motion:reduce){#quiz-first-paint [data-quiz-start]::after{animation:none}}
</style>
<header><nav><a data-quiz-home href="/">Crochela</a><button type="button" data-quiz-sound aria-pressed="true">Som do quiz: ligado</button></nav></header>
<main><section><img src="${heroUrl}" alt="Fios e peças de crochê em um ateliê" width="448" height="224" fetchpriority="high" decoding="async"><h1>Descubra seu próximo passo no crochê</h1><p>Responda 5 perguntas rápidas e veja como a Crochela pode ajudar você na sua próxima peça.</p><button type="button" data-quiz-start>Começar o quiz <span aria-hidden="true">→</span></button><p data-quiz-status role="status" hidden></p><noscript>Ative o JavaScript para responder ao quiz.</noscript></section></main>
<footer><button type="button" data-quiz-privacy>Preferências de privacidade</button></footer>
</div>`;
}
