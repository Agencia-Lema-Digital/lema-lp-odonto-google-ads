import { LEAD_FORM_QUESTIONS } from "@/lib/lead-form";
import { PRIVACY_POLICY_URL } from "@/lib/site-links";

// Versão ESTÁTICA (SSR) da seção do formulário.
//
// Por que existe: o LeadForm real é carregado com dynamic({ ssr: false }) e é
// multi-step, então o HTML servido não continha nenhum <form>, <label> ou <input>
// — crawlers e auditorias que leem o HTML sem executar JS concluíam que a página
// usava um formulário externo/iframe.
//
// Este componente é o `loading` do dynamic: renderiza no servidor com TODAS as
// perguntas (markup semântico real) e é substituído pelo formulário interativo
// assim que o React hidrata. As perguntas vêm de LEAD_FORM_QUESTIONS, a mesma
// fonte do formulário real.
//
// Só o primeiro campo é visível; os demais ficam em .sr-only para o layout
// coincidir com o passo 1 do formulário real (sem salto visual/CLS) enquanto
// permanecem no DOM, acessíveis a leitores de tela e a quem lê o HTML.
export default function LeadFormStatic() {
  const [first, ...rest] = LEAD_FORM_QUESTIONS;

  const inputClass =
    "w-full px-4 py-3 rounded-xl font-body text-base text-brand-text focus:outline-none";
  const inputStyle = {
    border: "1.5px solid rgba(106,72,244,0.25)",
    background: "#FBFAFF",
  } as const;

  function Field({ q }: { q: (typeof LEAD_FORM_QUESTIONS)[number] }) {
    const id = `lf-${q.id}`;
    return (
      <>
        <label
          htmlFor={id}
          className="font-headline font-bold text-brand-text text-xl lg:text-2xl leading-snug"
        >
          {q.title}
          {q.required && (
            <span className="text-brand-primary ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {q.type === "textarea" ? (
          <textarea
            id={id}
            name={q.id}
            rows={4}
            placeholder={q.placeholder}
            required={q.required}
            className={`${inputClass} resize-none`}
            style={inputStyle}
          />
        ) : (
          <input
            id={id}
            name={q.id}
            type={q.type === "phone" ? "tel" : "text"}
            inputMode={q.type === "phone" ? "tel" : undefined}
            autoComplete={q.type === "name" ? "name" : q.type === "phone" ? "tel" : "off"}
            placeholder={q.placeholder}
            required={q.required}
            className={inputClass}
            style={inputStyle}
          />
        )}
      </>
    );
  }

  return (
    <section
      id="lead-form"
      className="relative py-10 lg:py-16 scroll-mt-20 overflow-hidden"
      aria-labelledby="lead-form-heading"
      style={{ background: "linear-gradient(135deg, #EDE9FE 0%, #F5F1EA 100%)" }}
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-1"
        style={{ background: "linear-gradient(90deg, #6A48F4, #4C2FC4, #143E66)" }}
      />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <p className="font-sub text-brand-primary text-base tracking-wide mb-4 inline-flex items-center justify-center gap-2">
            <span
              className="inline-block w-6 h-px"
              style={{ background: "linear-gradient(90deg, #6A48F4, #4C2FC4)" }}
              aria-hidden="true"
            />
            Poucas vagas por semana
          </p>
          <h2
            id="lead-form-heading"
            className="font-headline font-bold text-brand-text text-3xl sm:text-4xl lg:text-5xl text-balance mb-4 leading-tight"
          >
            Pronto para <span className="gradient-text">estruturar suas vendas?</span>
          </h2>
          <p className="font-body text-gray-600 text-base lg:text-lg">
            Preencha em 2 minutos.{" "}
            <br className="hidden lg:block" />
            A gente te liga em até 1 dia útil para confirmar a reunião.
          </p>
        </div>

        <div
          className="overflow-hidden rounded-2xl bg-white"
          style={{ boxShadow: "0 4px 32px rgba(106,72,244,0.10)" }}
        >
          <div className="bg-white px-6 py-8 sm:px-10 sm:py-10">
            <div
              className="w-full h-1.5 rounded-full overflow-hidden mb-2"
              style={{ background: "rgba(106,72,244,0.12)" }}
              aria-hidden="true"
            />
            <p className="font-body text-gray-400 text-xs text-right mb-6">
              1 de {LEAD_FORM_QUESTIONS.length}
            </p>

            {/* Sem action/method e com o botão em type="button": este markup é um
                placeholder até o React assumir; um submit nativo aqui recarregaria
                a página e perderia o lead. Como o form tem >1 campo e nenhum botão
                submit, o navegador também não faz implicit submission no Enter. */}
            <form
              name="captura-de-leads"
              className="min-h-[200px] flex flex-col justify-center gap-5"
            >
              <Field q={first} />

              {/* Demais perguntas: no DOM (e no HTML servido) desde o início, sem
                  ocupar espaço — o formulário real as revela passo a passo. */}
              <div className="sr-only">
                {rest.map((q) => (
                  <Field key={q.id} q={q} />
                ))}
              </div>

              <div className="flex items-center justify-end gap-4 pt-6">
                <button
                  type="button"
                  className="flex items-center gap-2 px-7 py-3 rounded-xl font-body font-semibold text-sm text-white"
                  style={{ background: "#6A48F4", boxShadow: "0 4px 14px rgba(106,72,244,0.35)" }}
                >
                  Continuar
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="font-body text-gray-400 text-xs">
            {/* Nova aba: abrir a política não pode descartar o preenchimento */}
            <a
              href={PRIVACY_POLICY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-gray-600 transition-colors"
            >
              Seus dados são confidenciais e protegidos pela LGPD
            </a>
            . Não enviamos spam.
          </p>
        </div>
      </div>
    </section>
  );
}
