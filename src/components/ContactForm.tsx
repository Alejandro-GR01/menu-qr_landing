import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Loader2, Mail, Phone, Send } from "lucide-react";
import emailjs, { EmailJSResponseStatus } from "@emailjs/browser";
import { CONTACT_FORM_ID } from "@/components/ContactButton";

const DEVELOPER_EMAIL = "alejandrogr01dev@gmail.com";

const CONSULTA_TYPES = [
  "Solicitar Menú QR",
  "Impresora térmica",
  "Hardware / PC recomendada",
  "Otra consulta",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s()-]{8,20}$/;
const MIN_FILL_MS = 3000;
const COOLDOWN_MS = 60_000;
const COOLDOWN_KEY = "contact-form-last-submit-at";

const MAX = {
  nombre: 80,
  contact: 120,
  negocio: 120,
  ciudad: 80,
  mensaje: 1500,
} as const;

const inputClasses =
  "w-full bg-bg-primary border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/40 transition-colors";

const labelClasses = "block text-sm font-medium text-text-primary mb-2";

type FormStatus = "idle" | "sending" | "success" | "error";

type ContactMethod = "email" | "phone";

type FieldErrors = {
  nombre?: string;
  contact?: string;
  negocio?: string;
  mensaje?: string;
};

function normalize(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function getCooldownRemaining(): number {
  try {
    const last = Number(localStorage.getItem(COOLDOWN_KEY) || "0");
    if (!last) return 0;
    return Math.max(0, COOLDOWN_MS - (Date.now() - last));
  } catch {
    return 0;
  }
}

function markSubmitted(): void {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors (private mode / blocked storage).
  }
}

export function ContactForm() {
  const [nombre, setNombre] = useState("");
  const [contactMethod, setContactMethod] = useState<ContactMethod>("email");
  const [contact, setContact] = useState("");
  const [negocio, setNegocio] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [tipo, setTipo] = useState<string>(CONSULTA_TYPES[0]);
  const [mensaje, setMensaje] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const mountedAtRef = useRef<number>(0);
  const feedbackTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (status !== "success") return;
    feedbackTimeoutRef.current = window.setTimeout(() => {
      setStatus("idle");
      setFeedback("");
    }, 5000);
    return () => {
      if (feedbackTimeoutRef.current !== null) {
        window.clearTimeout(feedbackTimeoutRef.current);
        feedbackTimeoutRef.current = null;
      }
    };
  }, [status]);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const nombreValue = normalize(nombre);
    const contactValue = normalize(contact);
    const negocioValue = normalize(negocio);
    const mensajeValue = mensaje.trim();

    if (!nombreValue) next.nombre = "El nombre es obligatorio.";
    if (!contactValue) {
      next.contact =
        contactMethod === "email"
          ? "El correo es obligatorio."
          : "El teléfono es obligatorio.";
    } else if (contactMethod === "email" && !EMAIL_PATTERN.test(contactValue)) {
      next.contact = "Ingresa un correo válido.";
    } else if (contactMethod === "phone" && !PHONE_PATTERN.test(contactValue)) {
      next.contact = "Ingresa un teléfono válido (ej: +53 5 123 4567).";
    }
    if (!negocioValue) next.negocio = "El nombre del negocio es obligatorio.";
    if (!mensajeValue) next.mensaje = "El mensaje es obligatorio.";
    return next;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback("");

    // Honeypot: bots suelen completar campos ocultos.
    if (website.trim()) {
      setStatus("success");
      setFeedback("Solicitud enviada. Te responderé lo antes posible.");
      return;
    }

    // Anti-bot mínimo: envíos instantáneos no son humanos.
    if (Date.now() - mountedAtRef.current < MIN_FILL_MS) {
      setStatus("error");
      setFeedback(
        "Revisa el formulario e inténtalo de nuevo en unos segundos.",
      );
      return;
    }

    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      const seconds = Math.ceil(remaining / 1000);
      setStatus("error");
      setFeedback(`Espera ${seconds} segundos antes de enviar otra solicitud.`);
      return;
    }

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("error");
      setFeedback(
        "El formulario no está configurado en este momento. Escribe directo al correo de contacto.",
      );
      console.error(
        "EmailJS config missing: VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY",
      );
      return;
    }

    const nombreValue = normalize(nombre);
    const contactValue = normalize(contact);
    const negocioValue = normalize(negocio);
    const ciudadValue = normalize(ciudad);
    const mensajeValue = mensaje.trim();
    const contactLabel = contactMethod === "email" ? "Correo" : "Teléfono";
    const contactHref =
      contactMethod === "email"
        ? `mailto:${contactValue}`
        : `tel:${contactValue.replace(/[^+\d]/g, "")}`;

    setStatus("sending");

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          name: nombreValue,
          contact: contactValue,
          contact_type: contactLabel,
          contact_href: contactHref,
          email: contactMethod === "email" ? contactValue : "",
          phone: contactMethod === "phone" ? contactValue : "",
          business: negocioValue,
          city: ciudadValue || "No indicada",
          type: tipo,
          message: mensajeValue,
          time: new Date().toLocaleString(),
        },
        {
          publicKey,
          blockHeadless: true,
          limitRate: {
            throttle: COOLDOWN_MS,
          },
        },
      );

      markSubmitted();
      setStatus("success");
      setFeedback("Solicitud enviada. Te responderé lo antes posible.");
      setNombre("");
      setContact("");
      setNegocio("");
      setCiudad("");
      setTipo(CONSULTA_TYPES[0]);
      setMensaje("");
      setWebsite("");
      setErrors({});
    } catch (error) {
      if (error instanceof EmailJSResponseStatus && error.status === 429) {
        markSubmitted();
        setStatus("error");
        setFeedback(
          "Has enviado varias solicitudes muy rápido. Espera un minuto e inténtalo de nuevo.",
        );
        return;
      }

      console.error("EmailJS send error:", error);
      setStatus("error");
      setFeedback(
        "No se pudo enviar la solicitud. Intenta de nuevo o escribe directo al correo de contacto.",
      );
    }
  };

  return (
    <section
      id={CONTACT_FORM_ID}
      aria-labelledby="contact-form-title"
      className="scroll-mt-24"
    >
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h2
            id="contact-form-title"
            className="text-3xl sm:text-4xl font-bold text-text-primary"
          >
            Envías tu <span className="text-primary">solicitud</span>
          </h2>
          <p className="mt-4 text-text-secondary text-lg">
            Cuentas sobre tu negocio y te respondo para coordinar la entrega del
            instalador.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-bg-surface border border-border rounded-2xl p-6 md:p-10"
        >
          {/* Honeypot anti-spam: oculto para humanos, atractivo para bots */}
          <div
            className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden"
            aria-hidden="true"
          >
            <label htmlFor="contact-website">Sitio web</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-nombre" className={labelClasses}>
                Nombre
              </label>
              <input
                id="contact-nombre"
                name="nombre"
                type="text"
                required
                aria-required="true"
                aria-invalid={!!errors.nombre}
                aria-describedby={
                  errors.nombre ? "contact-nombre-error" : undefined
                }
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Tu nombre y apellido"
                className={inputClasses}
                autoComplete="name"
                maxLength={MAX.nombre}
              />
              {errors.nombre && (
                <p
                  id="contact-nombre-error"
                  role="alert"
                  className="mt-2 text-xs leading-snug text-red-400"
                >
                  {errors.nombre}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-value" className={labelClasses}>
                {contactMethod === "email" ? "Correo electrónico" : "Teléfono"}
              </label>
              <div
                className={`flex items-center gap-2 bg-bg-primary border  rounded-xl px-3 py-1.5 transition-colors has-[input:focus]:border-primary has-[input:focus]:ring-3 has-[input:focus]:ring-primary/60   ${
                  errors.contact ? "border-red-400/50" : "border-border"
                }`}
              >
                <input
                  id="contact-value"
                  name={contactMethod === "email" ? "email" : "tel"}
                  type={contactMethod === "email" ? "email" : "tel"}
                  required
                  aria-required="true"
                  aria-invalid={!!errors.contact}
                  aria-describedby={
                    errors.contact ? "contact-value-error" : undefined
                  }
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={
                    contactMethod === "email"
                      ? "tu@correo.com"
                      : "+53 5 123 4567"
                  }
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-text-primary placeholder:text-text-secondary/70 border-0 shadow-none outline-none focus:border-0 focus:shadow-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:shadow-none"
                  autoComplete={contactMethod === "email" ? "email" : "tel"}
                  inputMode={contactMethod === "email" ? "email" : "tel"}
                  maxLength={MAX.contact}
                  spellCheck={false}
                  style={{ outline: "none" }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setContactMethod((prev) =>
                      prev === "email" ? "phone" : "email",
                    );
                    setContact("");
                    setErrors((prev) => ({ ...prev, contact: undefined }));
                  }}
                  aria-label={
                    contactMethod === "email"
                      ? "Cambiar a teléfono"
                      : "Cambiar a correo electrónico"
                  }
                  title={
                    contactMethod === "email"
                      ? "Usar teléfono"
                      : "Usar correo electrónico"
                  }
                  className="inline-flex shrink-0 items-center justify-center w-9 h-9 rounded-lg border border-border bg-bg-surface text-text-secondary hover:text-primary-text hover:border-primary/30 transition-colors"
                >
                  {contactMethod === "email" ? (
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.contact && (
                <p
                  id="contact-value-error"
                  role="alert"
                  className="mt-2 text-xs leading-snug text-red-400"
                >
                  {errors.contact}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-negocio" className={labelClasses}>
                Negocio / Nombre del local
              </label>
              <input
                id="contact-negocio"
                name="negocio"
                type="text"
                required
                aria-required="true"
                aria-invalid={!!errors.negocio}
                aria-describedby={
                  errors.negocio ? "contact-negocio-error" : undefined
                }
                value={negocio}
                onChange={(e) => setNegocio(e.target.value)}
                placeholder="Ej: Bar La Esquina"
                className={inputClasses}
                autoComplete="organization"
                maxLength={MAX.negocio}
              />
              {errors.negocio && (
                <p
                  id="contact-negocio-error"
                  role="alert"
                  className="mt-2 text-xs leading-snug text-red-400"
                >
                  {errors.negocio}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-ciudad" className={labelClasses}>
                Ciudad o país{" "}
                <span className="text-text-secondary">(opcional)</span>
              </label>
              <input
                id="contact-ciudad"
                name="ciudad"
                type="text"
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                placeholder="Ej: Buenos Aires, Argentina"
                className={inputClasses}
                autoComplete="address-level2"
                maxLength={MAX.ciudad}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="contact-tipo" className={labelClasses}>
                ¿Qué te interesa?
              </label>
              <select
                id="contact-tipo"
                name="tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className={inputClasses}
              >
                {CONSULTA_TYPES.map((tipoOption) => (
                  <option key={tipoOption} value={tipoOption}>
                    {tipoOption}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="contact-mensaje" className={labelClasses}>
                Mensaje
              </label>
              <textarea
                id="contact-mensaje"
                name="mensaje"
                rows={5}
                required
                aria-required="true"
                aria-invalid={!!errors.mensaje}
                aria-describedby={
                  errors.mensaje ? "contact-mensaje-error" : undefined
                }
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Ej: Tengo un bar con 12 mesas y quiero menú digital. ¿Cómo funciona y cuánto tarda la instalación?"
                className={`${inputClasses} resize-y`}
                maxLength={MAX.mensaje}
              />
              {errors.mensaje && (
                <p
                  id="contact-mensaje-error"
                  role="alert"
                  className="mt-2 text-xs leading-snug text-red-400"
                >
                  {errors.mensaje}
                </p>
              )}
            </div>
          </div>

          {feedback && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-6 text-sm rounded-xl px-4 py-3 border ${
                status === "success"
                  ? "text-green-400 border-green-400/30 bg-green-400/10"
                  : "text-red-400 border-red-400/30 bg-red-400/10"
              }`}
            >
              {feedback}
            </p>
          )}

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
            <button
              type="submit"
              disabled={status === "sending"}
              className="group relative inline-flex w-full sm:w-auto items-center justify-center gap-2.5 font-semibold rounded-xl bg-gradient-to-b from-primary to-primary-solid text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(194,94,68,0.55)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_14px_32px_-10px_rgba(194,94,68,0.72)] hover:from-primary-hover hover:to-primary transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(194,94,68,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary px-6 py-3 text-base"
            >
              {status === "sending" ? (
                <>
                  <Loader2
                    className="w-4 h-4 animate-spin"
                    aria-hidden="true"
                  />
                  Enviando...
                </>
              ) : (
                <>
                  <Send
                    className="w-4 h-4 opacity-90 transition-transform duration-200 group-hover:-translate-y-px"
                    aria-hidden="true"
                  />
                  Enviar solicitud
                </>
              )}
            </button>
          </div>

          <p className="mt-6 text-sm text-text-secondary text-center">
            Si lo prefieres puedes escribir directo a{" "}
            <a
              href={`mailto:${DEVELOPER_EMAIL}`}
              className="text-primary-text hover:text-primary-text underline underline-offset-2 transition-colors"
            >
              {DEVELOPER_EMAIL}
            </a>
          </p>
        </form>
      </div>
    </section>
  );
}
