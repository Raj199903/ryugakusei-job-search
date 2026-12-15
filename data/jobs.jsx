// data/jobs.jsx
export async function fetchRealJobs(location = "札幌市", keyword = "アルバイト") {
  try {
    const response = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        keywords: keyword,
        location: location,
      }),
    });

    const data = await response.json();

    return (data.jobs || []).map((job, index) => {
      const text = (job.title + " " + (job.snippet || "")).toLowerCase();

      let level = "N3";
      if (text.includes("n1")) level = "N1";
      else if (text.includes("n2")) level = "N2";
      else if (text.includes("n4") || text.includes("日常会話")) level = "N4";
      else if (text.includes("n5") || text.includes("日本語不要") || text.includes("english")) level = "N5";

      const isMonthly = job.salary && job.salary.includes("万");
      const salaryNum = parseInt((job.salary || "1100").replace(/[^0-9]/g, "")) || 1100;

      return {
        id: job.id || index + 1,
        title: job.title,
        company: job.company || "企業名非公開",
        location: job.location || location,
        type: text.includes("hotel") || text.includes("ホテル")
          ? "hotel"
          : text.includes("restaurant") || text.includes("kitchen") || text.includes("飲食") || text.includes("居酒屋")
          ? "restaurant"
          : text.includes("convenience") || text.includes("コンビニ")
          ? "convenience"
          : "it",
        level: level,
        salaryType: isMonthly ? "monthly" : "hourly",
        salary: isMonthly && salaryNum < 1000 ? salaryNum * 10000 : salaryNum,
        salaryText: job.salary || "時給1,100円〜（応相談）",
        beginner: text.includes("未経験") || text.includes("no experience") || true,
        description: job.snippet ? job.snippet.replace(/<[^>]*>?/gm, "") : "詳細をご確認ください。",
        link: job.link || "#",
      };
    });
  } catch (error) {
    console.error("Job fetch error:", error);
    return [];
  }
}