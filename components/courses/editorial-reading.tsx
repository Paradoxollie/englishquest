export function EditorialReading({ title, text, question, feedback }: {
  title: string; text: string; question: string; feedback: string;
}) {
  return (
    <article className="eq-lesson-examples">
      <p className="eq-caption">Journal du lycée · dossier fictif</p>
      <h3 lang="en" className="eq-h3">{title}</h3>
      <p lang="en">{text}</p>
      <p><strong>À la rédaction</strong> · {question}</p>
      <details>
        <summary>Comparer mon interprétation</summary>
        <p>{feedback}</p>
      </details>
    </article>
  );
}
