"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchRealJobs } from "../data/jobs";

type Job = {
  id: string | number;
  rawId?: number;
  title: string;
  company: string;
  location: string;
  type: string;
  level: string;
  salaryType: string;
  salary: number;
  salaryText: string;
  beginner: boolean;
  description: string;
  link: string;
  isFeatured?: boolean;
};

type Lang = "ja" | "en" | "ne";

const translations = {
  ja: {
    title: "留学生のための求人検索",
    subtitle: "外国人留学生向け求人検索Webアプリ（札幌・全国対応）",
    postBtn: "＋ 留学生向け求人を投稿する",
    closeBtn: "✕ フォームを閉じる",
    calcTitle: "留学生バイト・収入＆28時間チェック計算機",
    wageLabel: "時給（円）",
    hoursLabel: "週の労働時間（時間）",
    monthlyEst: "月収目安：約",
    yen: "円",
    overWarn: "⚠️ 週28時間を超えています！（入管法違反の恐れ）",
    safeMsg: "✅ 週28時間以内です（残り",
    hoursLeft: "時間働けます）",
    searchTitle: "自分に合った仕事を探そう！",
    locLabel: "勤務地",
    typeLabel: "職種",
    allTypes: "すべての職種",
    levelLabel: "日本語レベル",
    allLevels: "すべてのレベル",
    noReq: "不問",
    minMonth: "最低給与（月給）",
    minHour: "最低給与（時給）",
    beginnerOnly: "未経験歓迎の求人だけ表示",
    savedOnly: "❤️ 保存した求人だけ表示",
    jobListTitle: "求人一覧",
    loading: "求人を読み込み中...",
    countPrefix: "求人件数：",
    countSuffix: "件",
    noJobs: "条件に合う求人が見つかりませんでした。",
    detailBtn: "詳細を見る →",
    footer: "留学生の日本での就職活動をサポートします。",
  },
  en: {
    title: "Job Search for International Students",
    subtitle: "Part-time & Full-time Job Portal in Japan (Sapporo & Nationwide)",
    postBtn: "＋ Post a Student-Friendly Job",
    closeBtn: "✕ Close Form",
    calcTitle: "28-Hour Visa Limit & Monthly Income Calculator",
    wageLabel: "Hourly Wage (JPY)",
    hoursLabel: "Weekly Hours",
    monthlyEst: "Est. Monthly Income: ~",
    yen: "JPY",
    overWarn: "⚠️ Exceeds 28 hrs/week! (Student Visa Violation Risk)",
    safeMsg: "✅ Within 28-hour limit (",
    hoursLeft: "hrs remaining)",
    searchTitle: "Find the Right Job for You!",
    locLabel: "Location",
    typeLabel: "Job Category",
    allTypes: "All Categories",
    levelLabel: "Japanese Level (JLPT)",
    allLevels: "All Levels",
    noReq: "No Requirement",
    minMonth: "Min Monthly Salary",
    minHour: "Min Hourly Wage",
    beginnerOnly: "No Experience Required Only",
    savedOnly: "❤️ Show Saved Jobs Only",
    jobListTitle: "Available Jobs",
    loading: "Loading jobs...",
    countPrefix: "Total Jobs: ",
    countSuffix: "",
    noJobs: "No matching jobs found.",
    detailBtn: "View Details →",
    footer: "Supporting international students' career in Japan.",
  },
  ne: {
    title: "विद्यार्थीहरूका लागि काम खोज्ने पोर्टल",
    subtitle: "जापानमा रहेका विदेशी विद्यार्थीहरूको लागि काम खोज्ने वेब एप",
    postBtn: "＋ नयाँ काम (Job) पोस्ट गर्नुहोस्",
    closeBtn: "✕ फारम बन्द गर्नुहोस्",
    calcTitle: "हप्ताको २८ घण्टा नियम र मासिक आम्दानी क्याल्कुलेटर",
    wageLabel: "प्रति घण्टा तलब (येन)",
    hoursLabel: "हप्ताको काम गर्ने घण्टा",
    monthlyEst: "अनुमानित मासिक कमाई: करिब",
    yen: "येन",
    overWarn: "⚠️ हप्ताको २८ घण्टा नाघ्यो! (भिसा नियम उल्लंघन हुन सक्छ)",
    safeMsg: "✅ २८ घण्टा भित्रै छ (अझै",
    hoursLeft: "घण्टा काम गर्न मिल्छ)",
    searchTitle: "आफूलाई मिल्ने काम खोज्नुहोस्!",
    locLabel: "काम गर्ने ठाउँ (Location)",
    typeLabel: "कामको प्रकार",
    allTypes: "सबै प्रकारका काम",
    levelLabel: "जापानी भाषा लेभल",
    allLevels: "सबै लेभल",
    noReq: "भाषा नचाहिने",
    minMonth: "न्यूनतम मासिक तलब",
    minHour: "न्यूनतम प्रति घण्टा तलब",
    beginnerOnly: "अनुभव नचाहिने (未経験歓迎) मात्र",
    savedOnly: "❤️ सेभ गरेका काम मात्र देखाउनुहोस्",
    jobListTitle: "कामहरूको सूची",
    loading: "कामहरू लोड हुँदैछ...",
    countPrefix: "जम्मा काम: ",
    countSuffix: " वटा",
    noJobs: "तपाईंले खोजे अनुसारको काम भेटिएन।",
    detailBtn: "विवरण हेर्नुहोस् →",
    footer: "जापानमा विदेशी विद्यार्थीहरूको रोजगारीमा सहयोग पुर्याउँदै।",
  },
};

export default function Home() {
  const [lang, setLang] = useState<Lang>("ja");
  const t = translations[lang];

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Saved Favorites (LocalStorage)
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Search filters
  const [location, setLocation] = useState("札幌市");
  const [type, setType] = useState("");
  const [level, setLevel] = useState("");
  const [beginnerOnly, setBeginnerOnly] = useState(false);
  const [minMonthlySalary, setMinMonthlySalary] = useState("");
  const [minHourlySalary, setMinHourlySalary] = useState("");

  // 28-Hour Calculator States
  const [calcWage, setCalcWage] = useState<number>(1100);
  const [calcHours, setCalcHours] = useState<number>(20);
  const isOverLimit = calcHours > 28;
  const weeklyIncome = calcWage * calcHours;
  const monthlyIncome = Math.round(weeklyIncome * 4.33);

  // Job Post Form States
  const [showPostForm, setShowPostForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newJob, setNewJob] = useState({
    title: "",
    company: "",
    location: "札幌市中央区",
    type: "restaurant",
    level: "N4",
    salaryType: "hourly",
    salary: "1150",
    description: "",
  });

  // Load saved jobs from browser storage
  useEffect(() => {
    Promise.resolve().then(() => {
      const stored = localStorage.getItem("saved_ryugakusei_jobs");
      if (stored) setSavedIds(JSON.parse(stored));
    });
  }, []);

  const toggleSaveJob = (id: string | number) => {
    const strId = String(id);
    const updated = savedIds.includes(strId)
      ? savedIds.filter((item) => item !== strId)
      : [...savedIds, strId];
    setSavedIds(updated);
    localStorage.setItem("saved_ryugakusei_jobs", JSON.stringify(updated));
  };

  const loadAllJobs = useCallback(async () => {
    setLoading(true);
    const searchLocation = location.trim() === "" ? "日本" : location;

    try {
      const [dbRes, apiJobs] = await Promise.all([
        fetch("/api/db-jobs").then((res) => res.json()).catch(() => ({ jobs: [] })),
        fetchRealJobs(searchLocation, "アルバイト"),
      ]);

      const dbJobs: Job[] = dbRes.jobs || [];
      const filteredDbJobs =
        location.trim() === "" || location === "日本"
          ? dbJobs
          : dbJobs.filter((j) => j.location.includes(location.replace("市", "")));

      setJobs([...filteredDbJobs, ...apiJobs]);
    } catch (err) {
      console.error("Failed to load jobs:", err);
    } finally {
      setLoading(false);
    }
  }, [location]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAllJobs();
    }, 500);

    return () => clearTimeout(timer);
  }, [loadAllJobs]);

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/db-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJob),
      });
      if (res.ok) {
        alert("新しい求人をデータベースに登録しました！");
        setShowPostForm(false);
        setNewJob({
          title: "",
          company: "",
          location: "札幌市中央区",
          type: "restaurant",
          level: "N4",
          salaryType: "hourly",
          salary: "1150",
          description: "",
        });
        loadAllJobs();
      } else {
        alert("登録に失敗しました。");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteJob = async (rawId?: number) => {
    if (!rawId) return;
    if (!confirm("この求人をデータベースから削除しますか？")) return;
    try {
      const res = await fetch(`/api/db-jobs?id=${rawId}`, { method: "DELETE" });
      if (res.ok) loadAllJobs();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchType = type === "" || job.type === type;
    const matchLevel =
      level === "" || level === "no-requirement" || job.level === level;
    const matchBeginner = !beginnerOnly || job.beginner;
    const matchSaved = !showSavedOnly || savedIds.includes(String(job.id));

    const matchSalary =
      job.salaryType === "monthly"
        ? minMonthlySalary === "" || job.salary >= Number(minMonthlySalary)
        : job.salaryType === "hourly"
        ? minHourlySalary === "" || job.salary >= Number(minHourlySalary)
        : true;

    return matchType && matchLevel && matchBeginner && matchSaved && matchSalary;
  });

  return (
    <main>
      <header className="header">
        {/* Language Switcher */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginBottom: "12px" }}>
          {(["ja", "en", "ne"] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              style={{
                padding: "4px 10px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.5)",
                backgroundColor: lang === l ? "white" : "transparent",
                color: lang === l ? "#1d4ed8" : "white",
                fontWeight: "bold",
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              {l === "ja" ? "🇯🇵 日本語" : l === "en" ? "🇺🇸 English" : "🇳🇵 नेपाली"}
            </button>
          ))}
        </div>

        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
        <button
          onClick={() => setShowPostForm(!showPostForm)}
          style={{
            marginTop: "14px",
            backgroundColor: "#fbbf24",
            color: "#1e3a8a",
            border: "none",
            padding: "10px 20px",
            borderRadius: "8px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          {showPostForm ? t.closeBtn : t.postBtn}
        </button>
      </header>

      {/* Job Post Form */}
      {showPostForm && (
        <section
          style={{
            backgroundColor: "#fffbeb",
            border: "2px solid #f59e0b",
            padding: "24px",
            borderRadius: "12px",
            marginBottom: "24px",
          }}
        >
          <h2 style={{ color: "#b45309", marginBottom: "16px" }}>
            新規求人登録（MySQLデータベース保存）
          </h2>
          <form
            onSubmit={handlePostJob}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "14px",
            }}
          >
            <label style={{ display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              求人タイトル *
              <input
                required
                type="text"
                placeholder="例：コンビニ夜勤スタッフ"
                value={newJob.title}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              会社・店舗名 *
              <input
                required
                type="text"
                placeholder="例：セブンイレブン札幌北口店"
                value={newJob.company}
                onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              勤務地 *
              <input
                required
                type="text"
                value={newJob.location}
                onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              職種
              <select
                value={newJob.type}
                onChange={(e) => setNewJob({ ...newJob, type: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              >
                <option value="restaurant">飲食店</option>
                <option value="hotel">ホテル</option>
                <option value="convenience">コンビニ</option>
                <option value="it">IT</option>
              </select>
            </label>

            <label style={{ display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              必要日本語レベル
              <select
                value={newJob.level}
                onChange={(e) => setNewJob({ ...newJob, level: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              >
                <option value="N1">N1</option>
                <option value="N2">N2</option>
                <option value="N3">N3</option>
                <option value="N4">N4</option>
                <option value="no-requirement">不問</option>
              </select>
            </label>

            <label style={{ display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              給与タイプ
              <select
                value={newJob.salaryType}
                onChange={(e) => setNewJob({ ...newJob, salaryType: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              >
                <option value="hourly">時給</option>
                <option value="monthly">月給</option>
              </select>
            </label>

            <label style={{ display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              金額（数字のみ） *
              <input
                required
                type="number"
                value={newJob.salary}
                onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              />
            </label>

            <label style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", fontWeight: "bold", fontSize: "0.85rem" }}>
              仕事内容・アピールポイント *
              <textarea
                required
                rows={3}
                placeholder="例：留学生多数在籍！シフト相談OK、まかない付き。"
                value={newJob.description}
                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                style={{ padding: "8px", borderRadius: "6px", border: "1px solid #d1d5db", marginTop: "4px" }}
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              style={{
                gridColumn: "1 / -1",
                backgroundColor: "#d97706",
                color: "white",
                padding: "12px",
                border: "none",
                borderRadius: "8px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {submitting ? "保存中..." : "データベースに求人を公開する"}
            </button>
          </form>
        </section>
      )}

      {/* 28-Hour Calculator Section */}
      <section className="calculator-section">
        <h2>{t.calcTitle}</h2>
        <div className="calc-grid">
          <label>
            {t.wageLabel}
            <input
              type="number"
              value={calcWage || ""}
              onChange={(e) => setCalcWage(Number(e.target.value))}
              placeholder="1100"
            />
          </label>

          <label>
            {t.hoursLabel}
            <input
              type="number"
              value={calcHours || ""}
              onChange={(e) => setCalcHours(Number(e.target.value))}
              placeholder="20"
            />
          </label>

          <div className="calc-result">
            <p>
              {t.monthlyEst} <strong>{monthlyIncome.toLocaleString()} {t.yen}</strong>
            </p>
            {isOverLimit ? (
              <p className="warning-text">{t.overWarn}</p>
            ) : (
              <p className="safe-text">
                {t.safeMsg} {28 - calcHours} {t.hoursLeft}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <h2>{t.searchTitle}</h2>

        <label>
          {t.locLabel}
          <input
            type="text"
            placeholder="例：札幌市"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>

        <label>
          {t.typeLabel}
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{t.allTypes}</option>
            <option value="hotel">ホテル (Hotel)</option>
            <option value="restaurant">飲食店 (Restaurant)</option>
            <option value="convenience">コンビニ (Convenience)</option>
            <option value="it">IT</option>
          </select>
        </label>

        <label>
          {t.levelLabel}
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">{t.allLevels}</option>
            <option value="N1">N1</option>
            <option value="N2">N2</option>
            <option value="N3">N3</option>
            <option value="N4">N4</option>
            <option value="no-requirement">{t.noReq}</option>
          </select>
        </label>

        <label>
          {t.minMonth}
          <input
            type="number"
            placeholder="220000"
            value={minMonthlySalary}
            onChange={(e) => setMinMonthlySalary(e.target.value)}
          />
        </label>

        <label>
          {t.minHour}
          <input
            type="number"
            placeholder="1100"
            value={minHourlySalary}
            onChange={(e) => setMinHourlySalary(e.target.value)}
          />
        </label>

        <div style={{ gridColumn: "1 / -1", display: "flex", gap: "20px", flexWrap: "wrap", marginTop: "6px" }}>
          <label className="checkbox-label" style={{ gridColumn: "auto" }}>
            <input
              type="checkbox"
              checked={beginnerOnly}
              onChange={(e) => setBeginnerOnly(e.target.checked)}
            />
            {t.beginnerOnly}
          </label>

          <label className="checkbox-label" style={{ gridColumn: "auto" }}>
            <input
              type="checkbox"
              checked={showSavedOnly}
              onChange={(e) => setShowSavedOnly(e.target.checked)}
            />
            {t.savedOnly} ({savedIds.length})
          </label>
        </div>
      </section>

      {/* Jobs Section */}
      <section className="jobs-section">
        <h2>{t.jobListTitle}</h2>

        {loading ? (
          <p>{t.loading}</p>
        ) : (
          <>
            <p>
              {t.countPrefix}
              {filteredJobs.length}
              {t.countSuffix}
            </p>

            {filteredJobs.length === 0 ? (
              <p>{t.noJobs}</p>
            ) : (
              <div className="jobs-list">
                {filteredJobs.map((job) => {
                  const isSaved = savedIds.includes(String(job.id));
                  return (
                    <article
                      className="job-card"
                      key={job.id}
                      style={
                        job.isFeatured
                          ? { border: "2px solid #f59e0b", backgroundColor: "#fffdf5" }
                          : {}
                      }
                    >
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                          {job.isFeatured ? (
                            <span
                              style={{
                                backgroundColor: "#fef3c7",
                                color: "#b45309",
                                fontSize: "0.75rem",
                                fontWeight: "bold",
                                padding: "3px 8px",
                                borderRadius: "6px",
                              }}
                            >
                              🌟 留学生特別求人
                            </span>
                          ) : (
                            <span />
                          )}

                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              onClick={() => toggleSaveJob(job.id)}
                              title="お気に入りに保存"
                              style={{
                                background: isSaved ? "#fee2e2" : "#f3f4f6",
                                border: "none",
                                borderRadius: "6px",
                                padding: "4px 8px",
                                cursor: "pointer",
                                fontSize: "0.85rem",
                              }}
                            >
                              {isSaved ? "❤️ 保存済" : "🤍 保存"}
                            </button>

                            {job.isFeatured && (
                              <button
                                onClick={() => handleDeleteJob(job.rawId)}
                                title="削除"
                                style={{
                                  background: "#f3f4f6",
                                  border: "none",
                                  borderRadius: "6px",
                                  padding: "4px 8px",
                                  cursor: "pointer",
                                  fontSize: "0.8rem",
                                  color: "#dc2626",
                                }}
                              >
                                🗑️
                              </button>
                            )}
                          </div>
                        </div>

                        <h3>{job.title}</h3>
                        <p>会社名：{job.company}</p>
                        <p>勤務地：{job.location}</p>
                        <p>給与：{job.salaryText}</p>
                        <p>日本語レベル：{job.level}</p>
                        <p>{job.beginner ? "未経験歓迎" : "経験が必要な場合あり"}</p>
                        <p>{job.description}</p>
                      </div>

                      <button
                        onClick={() => setSelectedJob(job)}
                        className="detail-button"
                        style={{ border: "none", cursor: "pointer", width: "100%" }}
                      >
                        {t.detailBtn}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      {/* Job Detail Modal */}
      {selectedJob && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "20px",
          }}
          onClick={() => setSelectedJob(null)}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "28px",
              borderRadius: "12px",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "85vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ color: "#1d4ed8", marginBottom: "12px" }}>{selectedJob.title}</h2>
            <p><strong>会社名：</strong>{selectedJob.company}</p>
            <p><strong>勤務地：</strong>{selectedJob.location}</p>
            <p><strong>給与：</strong>{selectedJob.salaryText}</p>
            <p><strong>日本語レベル：</strong>{selectedJob.level}</p>
            <p><strong>経験：</strong>{selectedJob.beginner ? "未経験歓迎" : "経験者優遇"}</p>
            <hr style={{ margin: "16px 0", borderColor: "#e5e7eb" }} />
            <p style={{ whiteSpace: "pre-line", lineHeight: "1.7" }}>{selectedJob.description}</p>

            <div style={{ display: "flex", gap: "12px", marginTop: "24px", flexWrap: "wrap" }}>
              <a
                href={`https://jp.indeed.com/jobs?q=${encodeURIComponent(
                  selectedJob.title + " " + selectedJob.company
                )}&l=${encodeURIComponent(selectedJob.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="detail-button"
                style={{ flex: 1, marginTop: 0 }}
              >
                Indeedで応募ページを探す ↗
              </a>
              <button
                onClick={() => setSelectedJob(null)}
                style={{
                  padding: "10px 18px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  backgroundColor: "#f3f4f6",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <p>{t.footer}</p>
      </footer>
    </main>
  );
}