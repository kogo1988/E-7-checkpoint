
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "E-7 기업 자격 체크 | K-Visa Navigator",
  description:
    "매출, 내국인 근로자 수, 업종 정보를 기반으로 E-7 외국인 전문인력 채용 가능성을 1차적으로 점검하는 도구입니다.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        {children}
      </body>
    </html>
  );
}
