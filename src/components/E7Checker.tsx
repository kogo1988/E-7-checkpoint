"use client";

import { useState, ChangeEvent, FormEvent } from "react";

type Lang = "ko" | "en";
type YesNoUnknown = "unknown" | "yes" | "no";
type Status = "good" | "border" | "risk";

interface CompanyProfile {
  name: string;
  industry: string;
  e7Code: string;
  annualSales: string;
  koreanEmployees: string;
  foreignEmployees: string;
  region: string;
}

interface RequirementChecklist {
  academic: YesNoUnknown;
  career: YesNoUnknown;
  license: YesNoUnknown;
  jobFit: YesNoUnknown;
  wage: YesNoUnknown;
}

interface EmployerChecklist {
  noTaxDelinquency: YesNoUnknown;
  noImmigrationSanction: YesNoUnknown;
  foreignerMgmtCompliance: YesNoUnknown;
}

interface IndicatorMetrics {
  sales?: number;
  kor?: number;
  ratio?: number;
  salesStatus: Status;
  korStatus: Status;
  ratioStatus: Status;
}

function t(lang: Lang, ko: string, en: string) {
  return lang === "ko" ? ko : en;
}

type RequirementPresetKey = "E-7-1" | "E-7-2" | "E-7-3" | "E-7-4" | "generic";

interface E7Rule {
  titleKo: string;
  titleEn: string;

  // 아래 항목들은 세부부호에 따라 없을 수도 있어서 전부 optional 로 둡니다.
  academicKo?: string;
  academicEn?: string;
  careerKo?: string;
  careerEn?: string;
  licenseKo?: string;
  licenseEn?: string;
  jobKo?: string;
  jobEn?: string;
  wageKo?: string;
  wageEn?: string;
}


const REQUIREMENT_PRESETS: Record<RequirementPresetKey, E7Rule> = {
  "E-7-1": {
    titleKo: "E-7-1 (전문직·엔지니어 등) 일반적 경향(전문인력 67개 직종)",
    titleEn: "E-7-1 (professional / engineer etc.) – typical trend",
    academicKo: "보통 관련 분야 학사 이상(또는 이에 준하는 학력)이 요구되는 코드군입니다.",
    academicEn: "Typically requires at least a Bachelor’s degree in a closely related field.",
    careerKo: "실무 경력과 전공의 연관성을 함께 보는 경우가 많습니다.",
    careerEn: "Work experience is usually reviewed together with major relevance.",
    licenseKo: "국가공인 자격증·전문자격이 있는 경우 심사에 유리하게 작용할 수 있습니다.",
    licenseEn: "National or professional licenses can strengthen the case.",
    jobKo: "실제 수행할 업무가 전공·경력과 어느 정도 일치하는지가 핵심 포인트입니다.",
    jobEn: "Key point is how closely the job duties match the candidate’s major/experience.",
    wageKo: "동일·유사 직무 내 한국인과 비교해 과도하게 낮지 않은 수준의 연봉이 필요합니다.",
    wageEn: "The salary should not be significantly lower than comparable Korean staff.",
  },
  "E-7-2": {
    titleKo: "E-7-2 (사무 및 서비스 종사 관련) 일반적 경향(준전문인력 10개 직종)",
    titleEn: "E-7-2 (Regarding clerical / service work) – typical trend",
    academicKo: "관련 전공 학사 또는 그에 상응하는 학력·경력이 요구될 수 있습니다.",
    academicEn: "Often requires relevant degree or equivalent education/experience.",
    careerKo: "포트폴리오·프로젝트 이력 등 실적 중심 심사가 이루어질 수 있습니다.",
    careerEn: "Portfolio and project history can be important.",
    licenseKo: "필수 자격증은 아니지만, 관련 자격·수상이 있으면 긍정 요소로 작용할 수 있습니다.",
    licenseEn: "Licenses are not always mandatory but can help if relevant.",
    jobKo: "실제 직무가 단순 보조·행정이 아니라, 고유의 전문성이 있는 역할인지가 중요합니다.",
    jobEn: "Duties should involve substantive expertise, not mere clerical tasks.",
    wageKo: "동종 업계 평균 이상, 전문성에 걸맞는 보수가 요구되는 경향이 있습니다.",
    wageEn: "Salary should be consistent with industry norms for such expertise.",
  },
  "E-7-3": {
    titleKo: "E-7-3 (사육사 등) 일반적 경향(일반기능 인력 9개 직종)",
    titleEn: "E-7-3 (animal caretaker etc.) – typical trend",
    academicKo: "동물원, 경마장, 경주용 동물 등 전문적으로 사육하는 농장 등에서 전문지식과 경험을 바탕으로 동물들의 건강상태를 체크하거나, 해삼 양식장에서 해삼 종묘 생산 및 해삼 사료의 개발과 가공에 종사하면서 관련 기술을 제공하는 등 관련 교육과정 또는 상당한 실무 경력이 중요하게 고려됩니다.",
    academicEn: "In facilities such as zoos, racetracks, or farms that professionally breed racing animals, it is essential to have relevant educational training or substantial practical experience, as the work involves checking animals’ health conditions based on specialized knowledge and experience. Likewise, in sea cucumber aquaculture farms, where duties include producing sea cucumber juveniles and developing and processing sea cucumber feed, the provision of related technical expertise is required, and such training or practical experience is given significant consideration.",
    wageKo: "E-7-3에 대한 별도 임금 기준 고시를 참고해야 하며, 지나치게 낮은 임금은 불리할 수 있습니다.",
    wageEn: "You must check the specific wage guideline for E-7-3; too low salary is risky.",
  },
  "E-7-4": {
    titleKo: "E-7-4 (제조업체 숙련 기능공 등) 일반적 경향(숙련기능 인력 3개 직종)",
    titleEn: "E-7-4 (skilled technician etc.) – typical trend",
    academicKo: "농산물, 가축, 원예, 제조업체, 건설업체에서 필요로 하는 기술이나 숙련된 기능 또는 동등한 학력·경력이 요구될 수 있습니다.",
    academicEn: "Skills, specialized trades, or equivalent education and experience required by agricultural producers, livestock operations, horticultural businesses, manufacturers, or construction companies may be necessary.",
    wageKo: "E-7-4에 대한 별도 임금 기준 고시를 참고해야 하며, 지나치게 낮은 임금은 불리할 수 있습니다.",
    wageEn: "You must check the specific wage guideline for E-7-3; too low salary is risky.",
  },
  generic: {
    titleKo: "E-7 일반 코드군(참고용 개괄 설명)",
    titleEn: "E-7 general (high-level reference)",
    academicKo: "대부분의 E-7 코드에서 관련 분야의 일정 수준 학력이 요구됩니다.",
    academicEn: "Most E-7 codes require some level of relevant education.",
    careerKo: "학력과 함께 실제 직무와 연관된 경력도 중요한 심사 요소입니다.",
    careerEn: "Practical work experience in related duties is a key factor.",
    licenseKo: "일부 코드에서는 관련 자격증·면허가 필수 또는 매우 중요한 요건일 수 있습니다.",
    licenseEn: "Some codes require specific licenses or treat them as very important.",
    jobKo: "실제 수행할 업무가 E-7 코드상 허용 직무와 어느 정도 일치해야 합니다.",
    jobEn: "Duties should substantially match the permitted jobs under the chosen code.",
    wageKo: "임금은 최소 기준뿐만 아니라, 동일·유사 직무 한국인과 비교한 균형도 중요합니다.",
    wageEn: "Salary matters both in meeting official minimums and parity with Korean staff.",
  },
};

function normalizePresetKey(rawCode: string): RequirementPresetKey {
  const norm = rawCode.trim().toUpperCase();
  if (norm.startsWith("E-7-1")) return "E-7-1";
  if (norm.startsWith("E-7-2")) return "E-7-2";
  if (norm.startsWith("E-7-3")) return "E-7-3";
  if (norm.startsWith("E-7-4")) return "E-7-4";
  return "generic";
}

export default function E7Checker() {
  const [lang, setLang] = useState<Lang>("ko");
  const [profile, setProfile] = useState<CompanyProfile>({
    name: "",
    industry: "",
    e7Code: "",
    annualSales: "",
    koreanEmployees: "",
    foreignEmployees: "",
    region: "",
  });

  const [reqChecklist, setReqChecklist] = useState<RequirementChecklist>({
    academic: "unknown",
    career: "unknown",
    license: "unknown",
    jobFit: "unknown",
    wage: "unknown",
  });

  const [empChecklist, setEmpChecklist] = useState<EmployerChecklist>({
    noTaxDelinquency: "unknown",
    noImmigrationSanction: "unknown",
    foreignerMgmtCompliance: "unknown",
  });

  const [result, setResult] = useState<string>("");
  const [level, setLevel] = useState<"low" | "mid" | "high" | null>(null);
  const [metrics, setMetrics] = useState<IndicatorMetrics | null>(null);
  const [weakPoints, setWeakPoints] = useState<string[]>([]);

  const onChange =
    (field: keyof CompanyProfile) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setProfile((prev) => ({ ...prev, [field]: e.target.value }));
    };

  // 🔁 여기서 전체 초기화 (입력 + 결과 전부 리셋)
  const handleReset = () => {
    setProfile({
      name: "",
      industry: "",
      e7Code: "",
      annualSales: "",
      koreanEmployees: "",
      foreignEmployees: "",
      region: "",
    });
    setReqChecklist({
      academic: "unknown",
      career: "unknown",
      license: "unknown",
      jobFit: "unknown",
      wage: "unknown",
    });
    setEmpChecklist({
      noTaxDelinquency: "unknown",
      noImmigrationSanction: "unknown",
      foreignerMgmtCompliance: "unknown",
    });
    setResult("");
    setLevel(null);
    setMetrics(null);
    setWeakPoints([]);
  };

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();

    const sales = Number(profile.annualSales.replace(/,/g, ""));
    const kor = Number(profile.koreanEmployees);
    const foreign = Number(profile.foreignEmployees || "0");

    let score = 0;

    // ── 매출 규모 평가 ─────────────────────────
    let salesStatus: Status = "risk";
    if (!Number.isNaN(sales) && sales > 0) {
      if (sales >= 100_000_000_000) {
        score += 2;
        salesStatus = "good";
      } else if (sales >= 30_000_000_000) {
        score += 1;
        salesStatus = "border";
      } else {
        salesStatus = "risk";
      }
    }

    // ── 내국인 근로자 수 평가 ──────────────────
    let korStatus: Status = "risk";
    if (!Number.isNaN(kor) && kor > 0) {
      if (kor >= 50) {
        score += 2;
        korStatus = "good";
      } else if (kor >= 10) {
        score += 1;
        korStatus = "border";
      } else {
        korStatus = "risk";
      }
    }

    // ── 외국인 비율 평가 ───────────────────────
    let ratio: number | undefined = undefined;
    let ratioStatus: Status = "risk";
    if (!Number.isNaN(kor) && kor > 0 && !Number.isNaN(foreign)) {
      ratio = foreign / kor; // 0.2 = 20%
      if (ratio <= 0.1) {
        ratioStatus = "good";
      } else if (ratio <= 0.2) {
        ratioStatus = "border";
      } else {
        ratioStatus = "risk";
        score -= 1;
      }
    }

    // ── 전체 레벨 산정 ─────────────────────────
    let lvl: "low" | "mid" | "high" = "low";
    if (score >= 3) lvl = "high";
    else if (score >= 1) lvl = "mid";
    setLevel(lvl);

    // 지표 메트릭 저장 (표에서 사용)
    setMetrics({
      sales: !Number.isNaN(sales) && sales > 0 ? sales : undefined,
      kor: !Number.isNaN(kor) && kor > 0 ? kor : undefined,
      ratio,
      salesStatus,
      korStatus,
      ratioStatus,
    });

    // ── 기본 설명 문장 ─────────────────────────
    const baseKo =
      lvl === "high"
        ? "기초 지표만 보았을 때, 귀사는 E-7 외국인 채용 심사에서 비교적 유리한 구간에 위치해 있을 가능성이 있습니다. 다만, E-7 세부코드별 학력·경력·임금 기준과 실제 직무 내용, 과거 출입국·노무 이력에 따라 결과는 달라질 수 있으므로, 실제 신청 전에는 반드시 출입국 전문 변호사와 구체적으로 검토하시기 바랍니다."
        : lvl === "mid"
        ? "기초 지표상으로는 매출 규모·내국인 근로자 수·외국인 비율 등을 종합할 때 케이스별로 결과가 갈릴 수 있는 구간에 해당합니다. 특히 선택하신 E-7 세부코드의 학력·경력·임금요건과 실제 채용 직무가 잘 맞는지, 그리고 회사의 과거 출입국·노무 이력에 문제가 없는지를 별도로 점검하시는 것이 좋습니다."
        : "기초 지표만 보았을 때는 E-7 외국인 채용 심사에서 다소 불리한 구간에 해당할 수 있습니다. 그렇다고 해서 반드시 불허된다는 의미는 아니며, 특수 전문성, 그룹사 규모, 상장 여부, 지방·중소·벤처 특례 등 추가 사정에 따라 보완 가능성이 있습니다. 개별 사안에 대해서는 전문가와의 상담이 필요합니다.";

    const baseEn =
      lvl === "high"
        ? "Based on the basic indicators alone, your company may be in a relatively strong position for E-7 review. However, the final outcome will depend on the specific E-7 sub-code, education / experience / wage requirements, actual job duties, and your compliance history. Please consult an immigration lawyer before filing."
        : lvl === "mid"
        ? "From the basic indicators (sales, number of Korean employees, foreign employee ratio), your case looks borderline or case-by-case. You should carefully check whether the chosen E-7 sub-code’s requirements on education, experience and wage are met and whether the actual duties match the code."
        : "Based on basic indicators alone, your company may be in a somewhat weaker position for E-7 review. This does not mean approval is impossible: group structure, special expertise, listing status, and SME / venture / regional incentives may still support the case. You should discuss your specific situation with a professional.";

    // ── 부족한 부분(지표 + 체크리스트) 정리 ─────────
    const issues: string[] = [];

    // 기초 지표 쪽 취약점
    if (salesStatus === "risk") {
      issues.push(
        t(
          lang,
          "· 매출 규모: 최근년도 매출이 300억 원 미만인 경우, E-7 심사에서 회사 규모 측면 가점이 크지 않을 수 있습니다. 그룹사 매출, 성장성, 투자 유치 이력 등으로 보완 가능한지 검토해 볼 필요가 있습니다.",
          "· Sales: If the latest annual sales are below approx. KRW 30B, there may be limited plus points from company size. Consider whether group sales, growth prospects or investment history can help."
        )
      );
    }

    if (korStatus === "risk") {
      issues.push(
        t(
          lang,
          "· 내국인 근로자 수: 상시 한국인 근로자가 10명 미만인 경우, 인력 구조 측면에서 상대적으로 작은 조직으로 보일 수 있습니다. 향후 채용 계획이나 그룹 차원의 인력 구조를 함께 설명할 필요가 있습니다.",
          "· Korean staff: If fewer than about 10 Korean employees, the company may look relatively small in staffing terms. You may need to explain future hiring plans or group-level staffing."
        )
      );
    }

    if (ratioStatus === "risk") {
      issues.push(
        t(
          lang,
          "· 외국인 비율: 내국인 대비 외국인 비율이 20%를 크게 초과하는 경우, 기존 외국인 관리 실태 및 향후 관리 계획에 대해 보다 엄격한 심사가 이루어질 수 있습니다.",
          "· Foreign ratio: If foreign workers exceed around 20% of the Korean workforce, immigration may scrutinize foreign worker management more strictly."
        )
      );
    }

    // 세부코드 요건 체크리스트
    if (reqChecklist.academic === "no") {
      issues.push(
        t(
          lang,
          "· 학력 요건: '충족하지 않음/불확실'로 표시하셨습니다. 선택하신 E-7 세부코드에서 요구하는 전공·학위 수준과 실제 학력이 일치하는지 별도 검토가 필요합니다.",
          "· Academic requirement: Marked as 'not satisfied / unclear'. You should verify whether the candidate’s degree and major meet the chosen E-7 sub-code’s requirements."
        )
      );
    }
    if (reqChecklist.career === "no") {
      issues.push(
        t(
          lang,
          "· 경력 요건: 관련 분야 실무 경력과 연차가 부족할 수 있습니다. 단기 인턴·단순 아르바이트 등은 경력으로 충분히 인정되지 않을 수 있습니다.",
          "· Career requirement: Relevant work experience may be insufficient. Short-term internships or minor part-time jobs may not fully count as experience."
        )
      );
    }
    if (reqChecklist.license === "no") {
      issues.push(
        t(
          lang,
          "· 자격증/면허: 해당 세부코드에서 자격증·면허가 중요한 코드인지 확인이 필요합니다. 필요 자격을 갖추지 못한 경우, 다른 코드 또는 비자 유형을 검토해야 할 수 있습니다.",
          "· License / certificate: Check whether the chosen sub-code treats licenses as essential. If required licenses are missing, another code or visa type may need to be considered."
        )
      );
    }
    if (reqChecklist.jobFit === "no") {
      issues.push(
        t(
          lang,
          "· 직무 적합성: 실제 업무가 E-7 직무 분류표상 허용되는 역할과 충분히 일치하지 않을 수 있습니다. 직무기술서(Job Description)를 다시 정리하여 법무부 기준에 맞게 설계할 필요가 있습니다.",
          "· Job-duty fit: Actual duties may not align well with the permitted jobs under the E-7 code. You may need to refine the job description to clearly fit the immigration criteria."
        )
      );
    }
    if (reqChecklist.wage === "no") {
      issues.push(
        t(
          lang,
          "· 임금 요건: 제시 임금이 고시된 최소 기준 또는 동종 한국인 근로자 보수와 비교하여 낮은 수준일 수 있습니다. 임금 조건 조정이 필요한지 전문 자문을 받아 보시는 것이 좋습니다.",
          "· Wage requirement: Offered salary may be low compared with guideline minimums or comparable Korean staff. Review whether wage adjustments are needed."
        )
      );
    }

    // 고용주 요건 체크리스트
    if (empChecklist.noTaxDelinquency === "no") {
      issues.push(
        t(
          lang,
          "· 세금·4대보험 체납: 체납 이력이 있는 경우 심사에 부정적으로 작용할 수 있습니다. 체납 해소 및 납부 이력 정리 후 신청 전략을 세우는 것이 바람직합니다.",
          "· Tax / social insurance delinquency: Outstanding tax or social insurance issues can negatively affect the case. You may need to resolve them and prepare proper documentation first."
        )
      );
    }
    if (empChecklist.noImmigrationSanction === "no") {
      issues.push(
        t(
          lang,
          "· 출입국관리법 위반·사증제한 이력: 과거 허위 초청, 불법고용, 사증발급 제한 등 이력이 있다면 이번 심사에도 영향을 줄 수 있습니다. 처분 내용과 경과 기간에 대한 정밀한 법률 검토가 필요합니다.",
          "· Immigration sanctions / visa restrictions: Past violations (e.g. illegal employment, visa restrictions) may affect the current review. The details and time elapsed should be examined with a lawyer."
        )
      );
    }
    if (empChecklist.foreignerMgmtCompliance === "no") {
      issues.push(
        t(
          lang,
          "· 외국인 근로자 관리: 근로계약, 4대보험 가입, 근로시간·휴일 관리 등에서 외국인 근로자에 대한 법적 의무를 충분히 이행하지 못한 부분이 있을 수 있습니다. 고용노동·출입국 측면 모두에서 사전 정비가 필요합니다.",
          "· Foreign worker management: There may be gaps in contracts, social insurance, or working conditions for foreign staff. You should regularize these aspects before filing."
        )
      );
    }

    setWeakPoints(issues);
    setResult(lang === "ko" ? baseKo : baseEn);
  };

  return (
    <main>
      <div className="container">
        <header style={{ textAlign: "center", marginBottom: "1.8rem" }}>
          <div style={{ marginBottom: "0.7rem" }}>
            <span className="badge">
              <span>⚖️</span>
              <span>K-Visa Navigator · E-7 기업 자격 체크 (Beta)</span>
            </span>
          </div>
          <h1 style={{ fontSize: "2.1rem", fontWeight: 800, margin: "0.4rem 0" }}>
            {t(lang, "E-7 외국인 채용 가능성 1차 점검", "E-7 Eligibility Pre-Check for Companies")}
          </h1>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "#e5e7eb" }}>
            {t(
              lang,
              "매출·내국인 근로자 수·외국인 비율·업종 정보를 기반으로 E-7 채용 가능성을 간단히 가늠해 보는 도구입니다.",
              "A quick, non-binding tool to roughly check if your company might qualify to hire E-7 foreign professionals."
            )}
          </p>

          <div className="disclaimer-box">
            <strong>{t(lang, "법률책임 한계 고지", "Disclaimer")}</strong>
            <span style={{ fontSize: "0.7rem", opacity: 0.9, marginLeft: "0.3rem" }}>
              (AI assistant · not legal advice)
            </span>
            <p style={{ marginTop: "0.35rem" }}>
              {t(
                lang,
                "이 도구는 E-7 외국인 채용을 고려하는 기업이 자기 점검을 해 볼 수 있도록 돕기 위한 일반 정보 제공용 서비스입니다. 구체적인 사건에 대한 법률 자문이나 심사 결과를 보장하지 않으며, 실제 신청 여부와 전략 결정은 전적으로 사용자와 담당 변호사에게 달려 있습니다. 최종 신청 전에는 반드시 출입국·이민 전문 변호사 또는 공인 전문가와 상담하시기 바랍니다.",
                "This tool provides general, high-level information only, to help companies self-screen before considering E-7 hiring. It is not legal advice and does not guarantee any outcome. Any filing decision and strategy must be made together with a qualified immigration lawyer or professional."
              )}
            </p>
          </div>
        </header>

        <div className="grid">
          {/* LEFT: FORM + 체크리스트 */}
          <section className="card">
            <div className="card-inner">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
                <h2 style={{ fontSize: "0.95rem", margin: 0 }}>
                  {t(lang, "회사 기본 정보", "Company profile")}
                </h2>
                <select
                  className="select"
                  style={{ maxWidth: "120px" }}
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Lang)}
                >
                  <option value="ko">한국어</option>
                  <option value="en">English</option>
                </select>
              </div>

              <form onSubmit={handleCheck}>
                <div style={{ display: "grid", gap: "0.6rem" }}>
                  <Field
                    label={t(lang, "회사명(선택)", "Company name (optional)")}
                    value={profile.name}
                    onChange={onChange("name")}
                    placeholder={t(lang, "예: ㈜코루스테크", "e.g. KORUS Tech Inc.")}
                  />
                  <Field
                    label={t(lang, "업종 / 산업분야", "Industry / business field")}
                    value={profile.industry}
                    onChange={onChange("industry")}
                    placeholder={t(lang, "예: 소프트웨어 개발, 바이오 R&D", "e.g. software development, bio R&D")}
                  />
                  <Field
                    label={t(lang, "E-7 세부코드(알고 있는 경우)", "E-7 sub-code (if known)")}
                    value={profile.e7Code}
                    onChange={onChange("e7Code")}
                    placeholder={t(lang, "예: E-7-1, E-7-2 등", "e.g. E-7-1, E-7-2")}
                  />

                  {profile.e7Code.trim() && <E7RequirementBox lang={lang} e7Code={profile.e7Code} />}

                  <Field
                    label={t(lang, "최근년도 매출액(원)", "Latest annual sales (KRW)")}
                    value={profile.annualSales}
                    onChange={onChange("annualSales")}
                    placeholder={t(lang, "예: 35,000,000,000", "e.g. 35,000,000,000")}
                  />
                  <Field
                    label={t(lang, "내국인 상시 근로자 수", "Number of Korean employees")}
                    value={profile.koreanEmployees}
                    onChange={onChange("koreanEmployees")}
                    placeholder={t(lang, "예: 25명", "e.g. 25")}
                  />
                  <Field
                    label={t(lang, "현 외국인 근로자 수(선택)", "Current foreign employees (optional)")}
                    value={profile.foreignEmployees}
                    onChange={onChange("foreignEmployees")}
                    placeholder={t(lang, "예: 3명", "e.g. 3")}
                  />
                  <Field
                    label={t(lang, "본점 소재지(선택)", "Head office location (optional)")}
                    value={profile.region}
                    onChange={onChange("region")}
                    placeholder={t(lang, "예: 서울, 경기, 인천 등", "e.g. Seoul, Gyeonggi, Busan")}
                  />
                </div>

                {/* E-7 세부코드 요건 체크리스트 */}
                <div
                  style={{
                    marginTop: "1.2rem",
                    paddingTop: "0.9rem",
                    borderTop: "1px solid rgba(148,163,184,0.5)",
                  }}
                >
                  <h3 style={{ fontSize: "0.85rem", margin: 0, marginBottom: "0.4rem" }}>
                    {t(
                      lang,
                      "E-7 세부코드별 자기 점검 체크리스트",
                      "Self-check checklist by E-7 sub-code"
                    )}
                  </h3>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-sub)", marginBottom: "0.5rem" }}>
                    {t(
                      lang,
                      "아래 항목은 참고용 자기점검입니다. '아니오/불확실'이더라도 다른 사정으로 보완될 수 있으며, 실제 판단은 담당 변호사와의 상담을 통해 이루어져야 합니다.",
                      "The following is a self-check only. Even if you select 'No / unsure', other factors may compensate. Final assessment must be made with a lawyer."
                    )}
                  </p>
                  <div style={{ display: "grid", gap: "0.45rem" }}>
                    <YesNoSelect
                      lang={lang}
                      label={t(lang, "학력 요건(전공·학위 수준)", "Academic requirement (major / degree)")}
                      value={reqChecklist.academic}
                      onChange={(v) => setReqChecklist((prev) => ({ ...prev, academic: v }))}
                    />
                    <YesNoSelect
                      lang={lang}
                      label={t(lang, "경력 요건(관련 실무 연차)", "Career requirement (related experience)")}
                      value={reqChecklist.career}
                      onChange={(v) => setReqChecklist((prev) => ({ ...prev, career: v }))}
                    />
                    <YesNoSelect
                      lang={lang}
                      label={t(lang, "자격증·면허 보유", "Relevant licenses / certificates")}
                      value={reqChecklist.license}
                      onChange={(v) => setReqChecklist((prev) => ({ ...prev, license: v }))}
                    />
                    <YesNoSelect
                      lang={lang}
                      label={t(
                        lang,
                        "직무 내용이 코드상 허용 직무와 일치",
                        "Job duties match permitted jobs for this code"
                      )}
                      value={reqChecklist.jobFit}
                      onChange={(v) => setReqChecklist((prev) => ({ ...prev, jobFit: v }))}
                    />
                    <YesNoSelect
                      lang={lang}
                      label={t(
                        lang,
                        "임금 수준이 고시 기준 및 한국인과 비교해 적정",
                        "Wage level is appropriate vs. guideline and Korean staff"
                      )}
                      value={reqChecklist.wage}
                      onChange={(v) => setReqChecklist((prev) => ({ ...prev, wage: v }))}
                    />
                  </div>
                </div>

                {/* 고용주 요건 체크리스트 */}
                <div
                  style={{
                    marginTop: "1.1rem",
                    paddingTop: "0.9rem",
                    borderTop: "1px dashed rgba(148,163,184,0.5)",
                  }}
                >
                  <h3 style={{ fontSize: "0.85rem", margin: 0, marginBottom: "0.4rem" }}>
                    {t(lang, "고용주 요건 체크리스트", "Employer-side checklist")}
                  </h3>
                  <div style={{ display: "grid", gap: "0.45rem" }}>
                    <YesNoSelect
                      lang={lang}
                      label={t(
                        lang,
                        "세금·4대보험 등 체납 사실 없음",
                        "No serious tax / social insurance delinquency"
                      )}
                      value={empChecklist.noTaxDelinquency}
                      onChange={(v) =>
                        setEmpChecklist((prev) => ({
                          ...prev,
                          noTaxDelinquency: v,
                        }))
                      }
                    />
                    <YesNoSelect
                      lang={lang}
                      label={t(
                        lang,
                        "최근 출입국관리법 위반·사증발급 제한 처분 없음",
                        "No recent immigration violations / visa restriction orders"
                      )}
                      value={empChecklist.noImmigrationSanction}
                      onChange={(v) =>
                        setEmpChecklist((prev) => ({
                          ...prev,
                          noImmigrationSanction: v,
                        }))
                      }
                    />
                    <YesNoSelect
                      lang={lang}
                      label={t(
                        lang,
                        "외국인 근로자에 대한 근로계약·4대보험·근로조건 관리가 적정",
                        "Foreign workers properly managed (contracts, insurance, conditions)"
                      )}
                      value={empChecklist.foreignerMgmtCompliance}
                      onChange={(v) =>
                        setEmpChecklist((prev) => ({
                          ...prev,
                          foreignerMgmtCompliance: v,
                        }))
                      }
                    />
                  </div>
                </div>

                {/* 🔘 버튼 영역: 왼쪽 '초기화', 오른쪽 '점검 실행' */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: "1.1rem",
                    gap: "0.6rem",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-primary"
                    style={{
                      backgroundColor: "transparent",
                      border: "1px solid rgba(148,163,184,0.8)",
                      color: "#e5e7eb",
                    }}
                  >
                    {t(lang, "입력값 초기화", "Reset all")}
                  </button>
                  <button type="submit" className="btn-primary">
                    {t(lang, "E-7 채용 가능성 간단 점검", "Check E-7 eligibility (rough)")}
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* RIGHT: RESULT */}
          <section className="card">
            <div className="card-inner">
              <h2 style={{ fontSize: "0.95rem", marginTop: 0, marginBottom: "0.7rem" }}>
                {t(lang, "AI 자기 점검 결과", "AI self-check result")}
              </h2>

              {!level && !result && (
                <p style={{ fontSize: "0.8rem", color: "var(--text-sub)" }}>
                  {t(
                    lang,
                    "왼쪽에 회사 및 체크리스트 정보를 입력한 후 버튼을 누르면, 매출·인원 구성 + 체크리스트를 종합한 3단계(높음/중간/낮음) 자기 점검 결과와 보완 포인트를 안내합니다.",
                    "Fill in the company data and checklist on the left, then click the button. The tool shows a 3-level rough indication plus points to review."
                  )}
                </p>
              )}

              {level && (
                <div style={{ marginBottom: "0.9rem" }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "0.25rem 0.8rem",
                      borderRadius: "9999px",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      background:
                        level === "high"
                          ? "rgba(22, 163, 74, 0.18)"
                          : level === "mid"
                          ? "rgba(234, 179, 8, 0.18)"
                          : "rgba(248, 113, 113, 0.14)",
                      color:
                        level === "high"
                          ? "#4ade80"
                          : level === "mid"
                          ? "#facc15"
                          : "#fca5a5",
                    }}
                  >
                    {t(
                      lang,
                      level === "high"
                        ? "기초 지표상: 비교적 유리한 구간"
                        : level === "mid"
                        ? "기초 지표상: 케이스별 판단 구간"
                        : "기초 지표상: 다소 불리한 구간",
                      level === "high"
                        ? "Basic indicators: relatively strong position"
                        : level === "mid"
                        ? "Basic indicators: borderline / case-by-case"
                        : "Basic indicators: relatively weaker position"
                    )}
                  </span>
                </div>
              )}

              {result && (
                <p style={{ fontSize: "0.8rem", lineHeight: 1.7, whiteSpace: "pre-line" }}>{result}</p>
              )}

              {/* ── 지표 비교표 ───────────────────────────────── */}
              {metrics && (
                <div style={{ marginTop: "1rem" }}>
                  <h3 style={{ fontSize: "0.85rem", marginBottom: "0.4rem" }}>
                    {t(lang, "기초 지표 비교표", "Basic indicator comparison")}
                  </h3>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: "0.75rem",
                    }}
                  >
                    <thead>
                      <tr>
                        <th
                          style={{
                            borderBottom: "1px solid rgba(148,163,184,0.5)",
                            textAlign: "left",
                            padding: "0.3rem",
                          }}
                        >
                          {t(lang, "항목", "Item")}
                        </th>
                        <th
                          style={{
                            borderBottom: "1px solid rgba(148,163,184,0.5)",
                            textAlign: "left",
                            padding: "0.3rem",
                          }}
                        >
                          {t(lang, "입력값", "Input")}
                        </th>
                        <th
                          style={{
                            borderBottom: "1px solid rgba(148,163,184,0.5)",
                            textAlign: "left",
                            padding: "0.3rem",
                          }}
                        >
                          {t(lang, "참고 기준", "Guideline")}
                        </th>
                        <th
                          style={{
                            borderBottom: "1px solid rgba(148,163,184,0.5)",
                            textAlign: "left",
                            padding: "0.3rem",
                          }}
                        >
                          {t(lang, "평가", "Assessment")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* 매출 */}
                      <tr>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {t(lang, "최근년도 매출액", "Latest annual sales")}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {metrics.sales
                            ? `${metrics.sales.toLocaleString()} KRW`
                            : t(lang, "미입력", "Not entered")}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {t(
                            lang,
                            "300억 이상이면 상대적으로 유리, 1,000억 이상이면 상당히 안정적인 규모",
                            "≥ KRW 30B is relatively favorable; ≥ KRW 100B is very strong"
                          )}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {statusText(metrics.salesStatus, lang)}
                        </td>
                      </tr>

                      {/* 내국인 근로자 */}
                      <tr>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {t(lang, "내국인 상시 근로자 수", "Korean employees")}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {metrics.kor !== undefined
                            ? `${metrics.kor} ${t(lang, "명", "employees")}`
                            : t(lang, "미입력", "Not entered")}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {t(
                            lang,
                            "10인 이상이면 기본, 50인 이상이면 규모 측면에서 비교적 안정적",
                            "≥ 10 as a base line; ≥ 50 is relatively solid in size"
                          )}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {statusText(metrics.korStatus, lang)}
                        </td>
                      </tr>

                      {/* 외국인 비율 */}
                      <tr>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {t(lang, "외국인 비율(추정)", "Estimated foreign ratio")}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {metrics.ratio !== undefined && !Number.isNaN(metrics.ratio)
                            ? `${(metrics.ratio * 100).toFixed(1)}%`
                            : t(lang, "계산 불가(인원 미입력)", "N/A (missing staff numbers)")}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {t(
                            lang,
                            "10% 이내는 비교적 안정, 10~20%는 주의, 20% 초과는 엄격 심사 가능",
                            "≤ 10% is relatively safe; 10–20% requires caution; > 20% may face strict review"
                          )}
                        </td>
                        <td style={{ padding: "0.3rem 0.3rem 0.25rem" }}>
                          {statusText(metrics.ratioStatus, lang)}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* 부족한 부분 설명 리스트 */}
                  {weakPoints.length > 0 && (
                    <div style={{ marginTop: "0.7rem" }}>
                      <h4 style={{ fontSize: "0.8rem", marginBottom: "0.25rem" }}>
                        {t(lang, "어느 부분이 취약한가요?", "Which parts look weaker?")}
                      </h4>
                      <ul
                        style={{
                          paddingLeft: "1.1rem",
                          margin: 0,
                          fontSize: "0.76rem",
                          lineHeight: 1.7,
                        }}
                      >
                        {weakPoints.map((text, idx) => (
                          <li key={idx}>{text}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <hr style={{ borderColor: "rgba(148,163,184,0.4)", margin: "1.1rem 0" }} />

              <p style={{ fontSize: "0.75rem", color: "var(--text-sub)", marginBottom: "0.3rem" }}>
                {t(
                  lang,
                  "※ 이 결과는 E-7 관련 법령·고시에 기초한 '대략적인 경향'만을 보여줄 뿐, 출입국관리사무소의 최종 심사 결과와 일치하지 않을 수 있습니다.",
                  "※ This result only reflects very rough trends under the current E-7 rules and may not match the actual outcome at the immigration office."
                )}
              </p>
              <p style={{ fontSize: "0.75rem", color: "var(--text-sub)" }}>
                {t(
                  lang,
                  "※ 구체적인 회사 구조, 지배·출자 관계, 그룹사 재무 상태, 직무 내용, 외국인 경력 등은 이 도구에 모두 반영되어 있지 않습니다.",
                  "※ Group structure, listing status, detailed job description, and the individual candidate's profile are not fully reflected in this tool."
                )}
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}) {
  return (
    <label style={{ fontSize: "0.78rem", color: "#e5e7eb" }}>
      <div style={{ marginBottom: "0.15rem" }}>{label}</div>
      <input className="input" value={value} onChange={onChange} placeholder={placeholder} />
    </label>
  );
}

function YesNoSelect({
  label,
  value,
  onChange,
  lang,
}: {
  label: string;
  value: YesNoUnknown;
  onChange: (v: YesNoUnknown) => void;
  lang: Lang;
}) {
  const text = {
    unknown: t(lang, "선택 안 함 / 잘 모르겠음", "Not selected / not sure"),
    yes: t(lang, "예 (대체로 충족)", "Yes (mostly satisfied)"),
    no: t(lang, "아니오 / 불확실", "No / unsure"),
  };
  return (
    <label style={{ fontSize: "0.78rem", color: "#e5e7eb" }}>
      <div style={{ marginBottom: "0.15rem" }}>{label}</div>
      <select
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value as YesNoUnknown)}
      >
        <option value="unknown">{text.unknown}</option>
        <option value="yes">{text.yes}</option>
        <option value="no">{text.no}</option>
      </select>
    </label>
  );
}

function E7RequirementBox({ lang, e7Code }: { lang: Lang; e7Code: string }) {
  if (!e7Code.trim()) return null;
  const key = normalizePresetKey(e7Code);
  const preset = REQUIREMENT_PRESETS[key];

  return (
    <div className="disclaimer-box" style={{ marginTop: "0.2rem" }}>
      <strong style={{ fontSize: "0.8rem" }}>
        {lang === "ko" ? preset.titleKo : preset.titleEn}
      </strong>
      <ul style={{ marginTop: "0.35rem", paddingLeft: "1.1rem", fontSize: "0.75rem" }}>
        <li>{lang === "ko" ? preset.academicKo : preset.academicEn}</li>
        <li>{lang === "ko" ? preset.careerKo : preset.careerEn}</li>
        <li>{lang === "ko" ? preset.licenseKo : preset.licenseEn}</li>
        <li>{lang === "ko" ? preset.jobKo : preset.jobEn}</li>
        <li>{lang === "ko" ? preset.wageKo : preset.wageEn}</li>
      </ul>
    </div>
  );
}

function statusText(status: Status, lang: Lang) {
  if (status === "good") {
    return t(lang, "비교적 유리한 수준", "Relatively favorable");
  }
  if (status === "border") {
    return t(lang, "케이스별 판단 구간", "Borderline / case-by-case");
  }
  return t(lang, "기초 지표상 다소 약한 구간", "Relatively weaker based on basic indicators");
}
