// app/api/db-jobs/route.js
import { NextResponse } from "next/server";
import { getPool } from "../../../lib/db";

async function ensureTableExists(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      type VARCHAR(50) NOT NULL,
      level VARCHAR(50) NOT NULL,
      salaryType VARCHAR(20) NOT NULL,
      salary INT NOT NULL,
      salaryText VARCHAR(100) NOT NULL,
      beginner BOOLEAN DEFAULT TRUE,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [existing] = await pool.query("SELECT COUNT(*) as count FROM jobs");
  if (existing[0].count === 0) {
    await pool.query(`
      INSERT INTO jobs (title, company, location, type, level, salaryType, salary, salaryText, beginner, description)
      VALUES 
      ('【留学生歓迎】札幌駅直結ホテルのフロントスタッフ', '札幌グランドホテル（提携）', '札幌市中央区', 'hotel', 'N2', 'hourly', 1250, '時給1,250円〜（交通費全額支給）', TRUE, '英語・ネパール語・日本語を活かせるフロント業務です。週28時間以内のシフト柔軟対応！'),
      ('未経験OK！すすきの人気スープカレー店のホール・キッチン', 'スープカレー札幌本店', '札幌市中央区すすきの', 'restaurant', 'N4', 'hourly', 1150, '時給1,150円〜（まかない無料）', TRUE, '日本語日常会話レベル（N4以上）で応募OK！先輩留学生スタッフも活躍中です。')
    `);
  }
}

export async function GET() {
  try {
    const pool = await getPool();
    await ensureTableExists(pool);
    const [rows] = await pool.query("SELECT * FROM jobs ORDER BY created_at DESC");
    const formattedJobs = rows.map((job) => ({
      ...job,
      id: `db-${job.id}`,
      rawId: job.id,
      beginner: Boolean(job.beginner),
      isFeatured: true,
      link: "#",
    }));
    return NextResponse.json({ jobs: formattedJobs });
  } catch (error) {
    console.error("MySQL GET Error:", error);
    return NextResponse.json({ jobs: [] }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const pool = await getPool();
    await ensureTableExists(pool);
    const body = await request.json();
    const { title, company, location, type, level, salaryType, salary, description } = body;
    const salaryText =
      salaryType === "monthly"
        ? `月給${Number(salary).toLocaleString()}円〜`
        : `時給${Number(salary).toLocaleString()}円〜`;

    await pool.query(
      `INSERT INTO jobs (title, company, location, type, level, salaryType, salary, salaryText, beginner, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, company, location, type, level, salaryType, Number(salary), salaryText, true, description]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("MySQL POST Error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false }, { status: 400 });

    const pool = await getPool();
    await pool.query("DELETE FROM jobs WHERE id = ?", [Number(id)]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("MySQL DELETE Error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}