import { StageScene } from "@/components/stage/StageScene"

interface Props {
  title: string
  sections: { title: string; body: React.ReactNode }[]
}

export function InfoPage({ title, sections }: Props) {
  return (
    <div className="page-x page-top min-h-[70vh]">
      <StageScene mode="off" />
      <h1 className="text-4xl md:text-6xl">{title}</h1>
      <div className="mt-8 max-w-3xl space-y-8 rounded-[2rem] bg-card p-5 text-lg text-card-foreground md:p-10">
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
