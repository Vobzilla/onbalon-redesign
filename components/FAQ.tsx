/** @format */

"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "Jak szybko dostarczacie balony?",
    a: "Dowozimy o każdej porze — również wieczorami i w weekendy. Standardowy czas realizacji to 5–6 godzin. Na późne godziny i dni wolne prosimy o zamówienie z wyprzedzeniem 2–3 dni — napisz do nas, a ustalimy szczegóły.",
  },
  {
    q: "Czy mogę zmienić gotowy zestaw?",
    a: "Tak. Zestawy na stronie to gotowe pomysły, a nie zamknięty katalog. Zmienimy kolory i cyfry, dodamy balony albo przygotujemy mniejszą wersję. Napisz, czego potrzebujesz, a szczerze doradzimy, co będzie wyglądać najlepiej.",
  },
  {
    q: "Czy balony z helem długo wytrzymują?",
    a: "Balony lateksowe z helem wytrzymują minimum 1–2 dni, foliowe od 3 do 7 dni. Pracujemy tylko na sprawdzonych, mocnych balonach, więc na każdą imprezę wystarczy z zapasem!",
  },
  {
    q: "Jaki jest obszar dostawy?",
    a: "Balony z helem dowozimy sami, własnym transportem, po całym Szczecinie – Centrum, Pogodno, Niebuszewo, Gumieńce, Warszewo, Prawobrzeże i inne dzielnice – oraz w okolicy do 15 km: Police, Mierzyn, Dobra, Gryfino. Przy większej odległości skontaktuj się z nami – ustalimy szczegóły.",
  },
  {
    q: "Jak przebiega potwierdzenie zamówienia?",
    a: "Po złożeniu zamówienia odezwiemy się do Ciebie w ciągu 15 minut (w godzinach 7–22) — telefonicznie lub przez WhatsApp/Messenger. Potwierdzimy szczegóły i ustalimy dokładną godzinę dostawy.",
  },
  {
    q: "Czy mogę zamówić niestandardowe dekoracje?",
    a: "Tak! Robimy dekoracje balonowe na każdą okazję: ścianki, girlandy, łuki, kolumny i duże cyfry – na urodziny, roczek, chrzest, komunię, wesele i eventy firmowe. Na terenie Szczecina montaż i demontaż są w cenie, poza Szczecinem doliczamy koszt dojazdu. Opisz swoje potrzeby, a przygotujemy indywidualną wycenę i projekt.",
  },
  {
    q: "Jak dokonać płatności?",
    a: "Płacisz dopiero po potwierdzeniu zamówienia, bez przedpłaty: gotówką przy dostawie, przelewem albo BLIK-iem. Szczegóły ustalamy podczas potwierdzenia.",
  },
  {
    q: "Czy wystawiacie fakturę VAT?",
    a: "Tak, wystawiamy faktury VAT. Podaj dane firmy podczas składania zamówienia lub napisz do nas bezpośrednio.",
  },
  {
    q: "Czy można odebrać balony osobiście?",
    a: "Tak! Zapraszamy do naszego sklepu z balonami przy ul. Księdza Hugona Kołłątaja 14/u2 w Szczecinie. Godziny otwarcia znajdziesz na dole strony.",
  },
  {
    q: "Jak wcześnie należy złożyć zamówienie?",
    a: "W pilnych przypadkach przyjmujemy zamówienia nawet w dniu imprezy — napisz do nas, sprawdzimy dostępność. Na wieczorne godziny, weekendy lub większe eventy prosimy o kontakt z wyprzedzeniem 2–3 dni.",
  },
  {
    q: "Czy mogę zamówić tylko kilka balonów?",
    a: "Oczywiście! W przypadku zamówień na kilka sztuk zapraszamy do bezpośredniego kontaktu z nami — balony można wybrać i odebrać osobiście w naszym sklepie w Szczecinie.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="faq" id="faq">
      <div className="faq-inner">
        <div className="faq-left">
          <p className="eyebrow">FAQ</p>
          <h2 className="section-title">
            Masz <em>pytania?</em>
            <br />
            Mamy odpowiedzi.
          </h2>
          <p className="faq-sub">
            Nie znalazłeś odpowiedzi? Skontaktuj się z nami — chętnie pomożemy
            dobrać idealny zestaw na Twoją uroczystość.
          </p>
          <a href="#" className="btn-primary" data-keep-clear onClick={e => { e.preventDefault(); window.dispatchEvent(new CustomEvent('open-contact-dropdown')) }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>
            </svg>
            Skontaktuj się z nami
          </a>
        </div>

        <div className="faq-list">
          {FAQS.map((f, i) => (
            <div key={i} className={`faq-item${open === i ? " open" : ""}`}>
              <button
                className="faq-q"
                onClick={() => setOpen(open === i ? null : i)}>
                <span>{f.q}</span>
                <span className="faq-icon">{open === i ? "×" : "+"}</span>
              </button>
              <div className="faq-a">
                <p>{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
