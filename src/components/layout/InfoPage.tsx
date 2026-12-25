interface Props {
  title: string
  sections: { title: string; body: React.ReactNode }[]
}

export function InfoPage({ title, sections }: Props) {
  return (
    <div className="page-x min-h-[70vh] py-8 md:py-12">
      <h1 className="text-4xl md:text-6xl">{title}</h1>
      <div className="mt-10 max-w-[65ch] space-y-8 text-lg">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl">{section.title}</h2>
            <p className="mt-2">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
