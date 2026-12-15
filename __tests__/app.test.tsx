import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Home from '../app/page';

// Mock fetch for API calls (/api/jobs and /api/db-jobs)
global.fetch = jest.fn((url: string) => {
  const sampleJob = {
    id: 'test-1',
    title: 'テスト飲食店スタッフ',
    company: '札幌カフェ',
    location: '札幌市中央区',
    wage: 1150,
    wageType: 'hourly',
    jobType: 'restaurant',
    japaneseLevel: 'N3',
    beginnerFriendly: true,
    description: '留学生歓迎のテスト求人です。',
    source: 'db',
  };

  if (typeof url === 'string' && url.includes('/api/db-jobs')) {
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ jobs: [sampleJob] }),
    });
  }

  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ jobs: [] }),
  });
}) as jest.Mock;

describe('留学生のための求人検索アプリ - ロジック・画面テスト', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // テスト1: メインタイトルの表示確認
  test('1. アプリのメインタイトルとサブタイトルが正しく表示される', async () => {
    render(<Home />);
    expect(screen.getByText('留学生のための求人検索')).toBeInTheDocument();
  });

  // テスト2: 週28時間以内（合法範囲）の計算ロジック確認
  test('2. 週20時間労働の場合、週28時間以内（残り8時間）と表示される', () => {
    render(<Home />);
    expect(screen.getByText(/週28時間以内です/)).toBeInTheDocument();
  });

  // テスト3: 週28時間超過（入管法違反警告）のロジック確認
  test('3. 週30時間労働を入力すると、週28時間超過の警告メッセージが表示される', () => {
    render(<Home />);
    const hoursInput = screen.getByDisplayValue('20');
    fireEvent.change(hoursInput, { target: { value: '30' } });
    expect(screen.getByText(/週28時間を超えています！/)).toBeInTheDocument();
  });

  // テスト4: 月収目安の自動計算ロジック確認 (1100円 * 20時間 * 4.33週 = 95,260円)
  test('4. 時給1100円・週20時間の月収目安が約95,260円と正しく計算される', () => {
    render(<Home />);
    expect(screen.getByText(/95,260/)).toBeInTheDocument();
  });

  // テスト5: 多言語切り替え（英語）の画面操作テスト
  test('5. EnglishボタンをクリックするとUIが英語表示に切り替わる', () => {
    render(<Home />);
    const englishBtn = screen.getByText(/English/);
    fireEvent.click(englishBtn);
    expect(screen.getByText('Job Search for International Students')).toBeInTheDocument();
  });

  // テスト6: APIからの求人データ取得と一覧表示テスト
  test('6. APIから取得した求人カードが画面に表示される', async () => {
    render(<Home />);
    const jobTitle = await screen.findByText('テスト飲食店スタッフ');
    expect(jobTitle).toBeInTheDocument();
  });
});