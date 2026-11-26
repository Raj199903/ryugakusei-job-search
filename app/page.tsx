
"use client";

import { useState } from "react";
import Link from "next/link";
import jobs from "../data/jobs";

export default function Home() {
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [level, setLevel] = useState("");
  const [beginnerOnly, setBeginnerOnly] = useState(false);

  // 月給と時給を別々に検索
  const [minMonthlySalary, setMinMonthlySalary] = useState("");
  const [minHourlySalary, setMinHourlySalary] = useState("");

  const filteredJobs = jobs.filter((job) => {
    const matchLocation = job.location
      .toLowerCase()
      .includes(location.trim().toLowerCase());

    const matchType = type === "" || job.type === type;

    const matchLevel =
      level === "" ||
      level === "no-requirement" ||
      job.level === level;

    const matchBeginner =
      !beginnerOnly || job.beginner;

    // 月給と時給を分けて検索
    const matchSalary =
      job.salaryType === "monthly"
        ? minMonthlySalary === "" ||
          job.salary >= Number(minMonthlySalary)
        : job.salaryType === "hourly"
        ? minHourlySalary === "" ||
          job.salary >= Number(minHourlySalary)
        : true;

    return (
      matchLocation &&
      matchType &&
      matchLevel &&
      matchBeginner &&
      matchSalary
    );
  });

  return (
    <main>
      <header className="header">
        <h1>留学生のための求人検索</h1>
        <p>外国人留学生向け求人検索Webアプリ</p>
      </header>

      <section className="search-section">
        <h2>自分に合った仕事を探そう！</h2>

        <label>勤務地</label>
        <input
          type="text"
          placeholder="例：札幌市"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <label>職種</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">すべての職種</option>
          <option value="hotel">ホテル</option>
          <option value="restaurant">飲食店</option>
          <option value="convenience">コンビニ</option>
          <option value="it">IT</option>
        </select>

        <label>日本語レベル</label>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
        >
          <option value="">すべてのレベル</option>
          <option value="N1">N1</option>
          <option value="N2">N2</option>
          <option value="N3">N3</option>
          <option value="N4">N4</option>
          <option value="no-requirement">不問</option>
        </select>

        <label>最低給与（月給）</label>
        <input
          type="number"
          placeholder="例：220000"
          value={minMonthlySalary}
          onChange={(e) => setMinMonthlySalary(e.target.value)}
        />

        <label>最低給与（時給）</label>
        <input
          type="number"
          placeholder="例：1100"
          value={minHourlySalary}
          onChange={(e) => setMinHourlySalary(e.target.value)}
        />

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={beginnerOnly}
            onChange={(e) => setBeginnerOnly(e.target.checked)}
          />
          未経験歓迎の求人だけ表示
        </label>
      </section>

      <section className="jobs-section">
        <h2>求人一覧</h2>
        <p>求人件数：{filteredJobs.length}件</p>

        {filteredJobs.length === 0 ? (
          <p>条件に合う求人が見つかりませんでした。</p>
        ) : (
          <div className="jobs-list">
            {filteredJobs.map((job) => (
              <article className="job-card" key={job.id}>
                <h3>{job.title}</h3>
                <p>会社名：{job.company}</p>
                <p>勤務地：{job.location}</p>
                <p>給与：{job.salaryText}</p>
                <p>日本語レベル：{job.level}</p>

                <p>
                  {job.beginner
                    ? "未経験歓迎"
                    : "経験が必要な場合あり"}
                </p>

                <p>{job.description}</p>

                <Link
                  href={`/jobs/${job.id}`}
                  className="detail-button"
                >
                  詳細を見る →
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="footer">
        <p>留学生の日本での就職活動をサポートします。</p>
      </footer>
    </main>
  );
}
