
import Link from "next/link";
import jobs from "../../../data/jobs";

export default async function JobDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const job = jobs.find((item) => item.id === Number(id));

  if (!job) {
    return (
      <main className="jobs-section">
        <h1>求人が見つかりませんでした。</h1>
        <Link href="/">求人一覧に戻る</Link>
      </main>
    );
  }

  return (
    <main className="jobs-section">
      <h1>{job.title}</h1>

      <article className="job-card">
        <h2>求人詳細</h2>

        <p>会社名：{job.company}</p>
        <p>勤務地：{job.location}</p>
        <p>職種：{job.type}</p>
        <p>給与：{job.salaryText}</p>
        <p>日本語レベル：{job.level}</p>
        <p>
          {job.beginner
            ? "未経験歓迎"
            : "経験が必要な場合あり"}
        </p>

        <h3>仕事内容</h3>
        <p>{job.description}</p>

        <Link href="/">求人一覧に戻る</Link>
      </article>
    </main>
  );
}
