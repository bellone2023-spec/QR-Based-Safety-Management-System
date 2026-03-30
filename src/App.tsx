import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

const API_BASE = "http://localhost:8080";

const STORAGE_KEY = "ijp-qr-safety-system-v14";
const SITE_CODE_PREF_KEY = "ijp-site-code-pref-v1";

const DEVELOPER_ID = "jongone020@";
const DEVELOPER_PW = "woon0623@naver";

type Screen =
  | "home"
  | "siteauth"
  | "goodcatch"
  | "nearmiss"
  | "msds"
  | "safetyinfo"
  | "inspection"
  | "adminlogin"
  | "admin";

type ReportType = "goodcatch" | "nearmiss";

type ReportStatus = "접수" | "조치중" | "조치완료";

type InspectionStatus = "접수" | "조치중" | "조치완료";

type UserRole =
  | "developer"
  | "company_admin"
  | "company_sub_admin"
  | "site_manager"
  | "supervisor"
  | "site_employee";

type AdminTab =
  | "dashboard"
  | "reports"
  | "msds"
  | "safetyinfo"
  | "sites"
  | "companies"
  | "accounts"
  | "inspection"
  | "background";

type Company = {
  id: string;
  name: string;
  code: string; // 회사 약자 예: IJP
  description?: string;
  createdAt: string;
  createdBy: string;
  archived?: boolean;
};

type Site = {
  id: string;
  companyId: string;
  siteName: string;
  siteCode: string;
  description?: string;
  address?: string;
  backgroundImage?: string;
  createdAt: string;
  createdBy: string;
  archived?: boolean;
};

type UserApprovalStatus = "pending" | "approved" | "rejected";

type User = {
  id: string;
  companyId: string;
  siteId?: string;

  name: string;
  phone: string;
  department: string;
  position: string;

  loginId: string;
  password: string;

  role: UserRole;
  approvalStatus: UserApprovalStatus;

  createdAt: string;
  createdBy?: string;

  approvedAt?: string;
  approvedBy?: string;

  rejectedAt?: string;
  rejectedBy?: string;
  rejectReason?: string;

  archived?: boolean;
};

type Report = {
  id: string;
  companyId: string;
  siteId: string;

  type: ReportType;
  date: string;

  reporter: string;
  reporterUserId?: string;

  department: string;
  location: string;
  category: string;

  title: string;
  description: string;
  action: string;

  status: ReportStatus;

  assignee?: string;
  dueDate?: string;
  completedDate?: string;
  prevention?: string;

  photoName?: string;
  photoDataUrl?: string;

  createdAt: string;
  createdBy?: string;

  updatedAt?: string;
  updatedBy?: string;

  archived?: boolean;
};

type MsdsVersion = {
  revision: string;
  pdfName?: string;
  pdfUrl?: string;
  pdfDataUrl?: string;
  summary?: string;
  changedAt: string;
};

type MsdsCategory = "페인트" | "윤활유" | "접착제" | "기타";

type MsdsItem = {
  id: string;
  companyId: string;
  siteId: string;

  material: string;
  code: string;
  area: string;
  revision: string;

  manufacturer?: string;

  category: MsdsCategory;
  customCategory?: string;

  hazard: string;
  summary?: string;

  pdfName?: string;
  pdfUrl?: string;
  pdfDataUrl?: string;

  versions: MsdsVersion[];

  createdAt: string;
  createdBy: string;

  updatedAt?: string;
  updatedBy?: string;

  archived?: boolean;
};

type SafetyInfo = {
  id: string;
  companyId: string;
  siteId: string;

  title: string;
  description: string;

  fileName?: string;
  fileUrl?: string;
  fileDataUrl?: string;
  fileType?: string;

  imageName?: string;
  imageUrl?: string;
  imageDataUrl?: string;

  createdAt: string;
  createdBy: string;

  updatedAt?: string;
  updatedBy?: string;

  archived?: boolean;
};

type SupervisorInspection = {
  id: string;
  companyId: string;
  siteId: string;

  inspectionDate: string;

  inspectorUserId: string;
  inspectorName: string;

  department: string;
  location: string;

  title: string;
  description: string;
  actionRequired: string;

  status: InspectionStatus;

  assignee?: string;
  dueDate?: string;
  completedDate?: string;
  prevention?: string;

  photoName?: string;
  photoDataUrl?: string;

  createdAt: string;
  createdBy: string;

  updatedAt?: string;
  updatedBy?: string;

  archived?: boolean;
};

type SiteCodeDraft = {
  companyId: string;
  nextNumber: number;
};

type AppData = {
  companies: Company[];
  sites: Site[];
  users: User[];
  reports: Report[];
  msds: MsdsItem[];
  safetyInfos: SafetyInfo[];
  supervisorInspections: SupervisorInspection[];
  siteCodeDrafts?: SiteCodeDraft[];

  homeImage: string;
  homeHeadline: string;
  homeSubtext: string;
};

const today = new Date().toISOString().slice(0, 10);

const defaultSiteBackground =
  "https://images.unsplash.com/photo-1513828742140-ccaa28f3eda0?q=80&w=1200&auto=format&fit=crop";

const defaultData: AppData = {
  companies: [
    {
      id: "COMP-001",
      name: "일진파워",
      code: "IJP",
      description: "일진파워 기본 회사 데이터",
      createdAt: today,
      createdBy: "system",
      archived: false,
    },
  ],

  sites: [
    {
      id: "SITE-001",
      companyId: "COMP-001",
      siteName: "포천복합",
      siteCode: "IJP-POCHEON-001",
      description: "포천복합 사업장",
      address: "경기도 포천시",
      backgroundImage: defaultSiteBackground,
      createdAt: today,
      createdBy: "system",
      archived: false,
    },
    {
      id: "SITE-002",
      companyId: "COMP-001",
      siteName: "동해사업소",
      siteCode: "IJP-DONGHAE-001",
      description: "동해사업소",
      address: "강원특별자치도 동해시",
      backgroundImage: defaultSiteBackground,
      createdAt: today,
      createdBy: "system",
      archived: false,
    },
  ],

  users: [
    {
      id: "USER-DEV-001",
      companyId: "COMP-001",
      siteId: undefined,
      name: "개발자",
      phone: "",
      department: "시스템개발",
      position: "개발자",
      loginId: DEVELOPER_ID,
      password: DEVELOPER_PW,
      role: "developer",
      approvalStatus: "approved",
      createdAt: today,
      createdBy: "system",
      approvedAt: today,
      approvedBy: "system",
      archived: false,
    },
    {
      id: "USER-SM-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      name: "포천 사업장관리자",
      phone: "010-0000-0000",
      department: "안전관리",
      position: "사업장관리자",
      loginId: "pocheon_admin",
      password: "pocheon123",
      role: "site_manager",
      approvalStatus: "approved",
      createdAt: today,
      createdBy: "system",
      approvedAt: today,
      approvedBy: "USER-DEV-001",
      archived: false,
    },
    {
      id: "USER-SUP-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      name: "포천 관리감독자",
      phone: "010-1111-1111",
      department: "터빈정비",
      position: "관리감독자",
      loginId: "pocheon_supervisor",
      password: "1234",
      role: "supervisor",
      approvalStatus: "approved",
      createdAt: today,
      createdBy: "USER-SM-001",
      approvedAt: today,
      approvedBy: "USER-SM-001",
      archived: false,
    },
    {
      id: "USER-EMP-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      name: "포천 직원",
      phone: "010-2222-2222",
      department: "기계팀",
      position: "사원",
      loginId: "pocheon_user",
      password: "1234",
      role: "site_employee",
      approvalStatus: "approved",
      createdAt: today,
      createdBy: "USER-SM-001",
      approvedAt: today,
      approvedBy: "USER-SM-001",
      archived: false,
    },
    {
      id: "USER-EMP-002",
      companyId: "COMP-001",
      siteId: "SITE-002",
      name: "동해 직원",
      phone: "010-3333-3333",
      department: "안전팀",
      position: "사원",
      loginId: "donghae_user",
      password: "1234",
      role: "site_employee",
      approvalStatus: "pending",
      createdAt: today,
      createdBy: "system",
      archived: false,
    },
  ],

  reports: [
    {
      id: "REPORT-GC-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      type: "goodcatch",
      date: today,
      reporter: "포천 직원",
      reporterUserId: "USER-EMP-001",
      department: "기계팀",
      location: "GT",
      category: "정리정돈",
      title: "통로 적치물 정리 필요",
      description:
        "작업 통로 주변에 자재가 적치되어 이동 시 걸림 위험이 있습니다.",
      action: "통로 주변 자재를 정리하고 적치장으로 이동 조치",
      status: "접수",
      assignee: "포천 사업장관리자",
      dueDate: today,
      prevention: "순회점검 시 통로 적치 여부 확인",
      createdAt: today,
      createdBy: "USER-EMP-001",
      archived: false,
    },
    {
      id: "REPORT-NM-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      type: "nearmiss",
      date: today,
      reporter: "포천 관리감독자",
      reporterUserId: "USER-SUP-001",
      department: "터빈정비",
      location: "HRSG",
      category: "미끄러짐",
      title: "계단 미끄러질 뻔한 사례",
      description: "계단 표면에 수분이 남아 있어 이동 중 미끄러질 뻔했습니다.",
      action: "흡수포 비치 및 바닥 상태 즉시 정비",
      status: "조치중",
      assignee: "포천 사업장관리자",
      dueDate: today,
      prevention: "작업 전 계단 및 통로 상태 확인 강화",
      createdAt: today,
      createdBy: "USER-SUP-001",
      archived: false,
    },
  ],

  msds: [
    {
      id: "MSDS-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      material: "질소",
      code: "N2-001",
      area: "가스보관소",
      revision: "2026-01-01",
      manufacturer: "예시제조사",
      category: "기타",
      customCategory: "고압가스",
      hazard: "질식 위험, 고압가스 주의",
      summary: "밀폐공간 사용 시 산소 결핍 위험이 있으므로 환기 확보 필요",
      pdfName: "질소_MSDS.pdf",
      pdfUrl: "",
      pdfDataUrl: "",
      versions: [
        {
          revision: "2026-01-01",
          pdfName: "질소_MSDS.pdf",
          pdfUrl: "",
          pdfDataUrl: "",
          summary: "최신 개정본",
          changedAt: today,
        },
      ],
      createdAt: today,
      createdBy: "system",
      archived: false,
    },
    {
      id: "MSDS-002",
      companyId: "COMP-001",
      siteId: "SITE-001",
      material: "윤활유",
      code: "LUBE-001",
      area: "터빈실",
      revision: "2026-02-01",
      manufacturer: "예시화학",
      category: "윤활유",
      customCategory: "",
      hazard: "피부 접촉 주의, 유출 시 미끄럼 위험",
      summary: "보호장갑 착용 및 누출 시 즉시 제거 필요",
      pdfName: "윤활유_MSDS.pdf",
      pdfUrl: "",
      pdfDataUrl: "",
      versions: [
        {
          revision: "2026-02-01",
          pdfName: "윤활유_MSDS.pdf",
          pdfUrl: "",
          pdfDataUrl: "",
          summary: "최신 개정본",
          changedAt: today,
        },
      ],
      createdAt: today,
      createdBy: "system",
      archived: false,
    },
  ],

  safetyInfos: [
    {
      id: "SAFE-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      title: "3월 안전점검 중점사항",
      description:
        "작업 전 TBM 실시, 보호구 착용 확인, 통로 적치 금지, 화기작업 전 소화기 비치 상태 점검",
      fileName: "3월_안전점검.pdf",
      fileUrl: "",
      fileDataUrl: "",
      fileType: "application/pdf",
      imageName: "",
      imageUrl: "",
      imageDataUrl: "",
      createdAt: today,
      createdBy: "USER-SM-001",
      archived: false,
    },
    {
      id: "SAFE-002",
      companyId: "COMP-001",
      siteId: "SITE-001",
      title: "아차사고 사례 공유",
      description:
        "계단, 통로 바닥의 수분 및 오염 상태를 수시로 확인하고 미끄럼 위험을 제거해야 합니다.",
      fileName: "",
      fileUrl: "",
      fileDataUrl: "",
      fileType: "",
      imageName: "",
      imageUrl: "",
      imageDataUrl: "",
      createdAt: today,
      createdBy: "USER-SM-001",
      archived: false,
    },
  ],

  supervisorInspections: [
    {
      id: "INSP-001",
      companyId: "COMP-001",
      siteId: "SITE-001",
      inspectionDate: today,
      inspectorUserId: "USER-SUP-001",
      inspectorName: "포천 관리감독자",
      department: "터빈정비",
      location: "ST",
      title: "일일 현장점검",
      description: "작업 전 보호구 착용 상태 및 통로 적치 여부 점검",
      actionRequired: "통로 정리 및 미착용 보호구 시정조치",
      status: "접수",
      assignee: "포천 사업장관리자",
      dueDate: today,
      prevention: "작업 시작 전 체크리스트 재확인",
      createdAt: today,
      createdBy: "USER-SUP-001",
      archived: false,
    },
  ],

  siteCodeDrafts: [
    {
      companyId: "COMP-001",
      nextNumber: 3,
    },
  ],

  homeImage:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=1200&auto=format&fit=crop",
  homeHeadline: "당신도 안전할 수 있다!",
  homeSubtext: "현장의 작은 관심이 큰 사고를 막습니다.",
};

const pageStyle: React.CSSProperties = {
  maxWidth: 1200,
  margin: "0 auto",
  padding: 16,
  fontFamily: "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif",
  color: "#0f172a",
};

const cardStyle: React.CSSProperties = {
  background: "white",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  padding: 16,
  boxShadow: "0 1px 2px rgba(15,23,42,0.05)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid #cbd5e1",
  outline: "none",
  marginBottom: 10,
  boxSizing: "border-box",
};

const textareaStyle: React.CSSProperties = {
  ...inputStyle,
  minHeight: 100,
  resize: "vertical",
};

const buttonStyle: React.CSSProperties = {
  padding: "11px 14px",
  borderRadius: 10,
  border: "none",
  cursor: "pointer",
  fontWeight: 700,
  width: "100%",
  marginBottom: 8,
};

const smallButtonStyle: React.CSSProperties = {
  padding: "8px 12px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  background: "#f8fafc",
  cursor: "pointer",
  fontWeight: 600,
  marginRight: 8,
  marginBottom: 8,
};

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("파일 읽기 실패"));
    reader.readAsDataURL(file);
  });
}

function openPdf(url?: string) {
  if (!url) {
    alert("열 수 있는 파일이 없습니다.");
    return;
  }
  window.open(url, "_blank");
}

function downloadDataUrl(dataUrl: string, fileName: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = fileName;
  a.click();
}

function reportLabel(type: ReportType) {
  return type === "goodcatch" ? "안전제안" : "아차사고";
}

function Home(props: {
  data: AppData;
  siteCodeInput: string;
  setSiteCodeInput: React.Dispatch<React.SetStateAction<string>>;
  openSiteByCode: () => void;
  setScreen: React.Dispatch<React.SetStateAction<Screen>>;
  adminRole: UserRole;
  rememberSiteCode: boolean;
  setRememberSiteCode: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const {
    data,
    siteCodeInput,
    setSiteCodeInput,
    openSiteByCode,
    setScreen,
    adminRole,
    rememberSiteCode,
    setRememberSiteCode,
  } = props;

  return (
    <div>
      <div
        style={{
          ...cardStyle,
          overflow: "hidden",
          padding: 0,
          marginBottom: 16,
        }}
      >
        <img
          src={data.homeImage}
          alt="메인"
          style={{
            width: "100%",
            height: 320,
            objectFit: "cover",
            display: "block",
            background: "#fff",
          }}
        />
      </div>

      <div
        style={{
          ...cardStyle,
          marginBottom: 16,
          background: "linear-gradient(135deg, #0f766e, #166534)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 12, opacity: 0.9 }}>안전관리 시스템</div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            lineHeight: 1.2,
            marginTop: 8,
          }}
        >
          {data.homeHeadline}
        </div>
        <div style={{ marginTop: 8, fontSize: 14, opacity: 0.95 }}>
          {data.homeSubtext}
        </div>
      </div>

      <div style={{ ...cardStyle, marginBottom: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>사업장 코드 입력</div>

        <input
          style={inputStyle}
          placeholder="사업장 코드 입력"
          value={siteCodeInput}
          onChange={(e) => setSiteCodeInput(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") openSiteByCode();
          }}
        />

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            color: "#334155",
            marginBottom: 10,
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={rememberSiteCode}
            onChange={(e) => setRememberSiteCode(e.target.checked)}
          />
          다음부터 사업장 코드 자동완성
        </label>

        <button
          style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
          onClick={openSiteByCode}
        >
          사업장 화면 열기
        </button>

        <div style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
          메인 화면에서는 MSDS와 안전정보가 보이지 않으며, 사업장 코드 입력
          후에만 조회할 수 있습니다.
        </div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <button
          style={{ ...buttonStyle, background: "#0f172a", color: "white" }}
          onClick={() =>
            setScreen(
              adminRole === "developer" ||
                adminRole === "site_manager" ||
                adminRole === "site_sub_manager"
                ? "admin"
                : "adminlogin"
            )
          }
        >
          로그인
        </button>
      </div>
    </div>
  );
}

function HeaderBar(props: {
  currentSite: Site | null;
  screen: Screen;
  setScreen: React.Dispatch<React.SetStateAction<Screen>>;
  userRole: UserRole;
  currentUser: User | null;
  logout: () => void;
  clearCurrentSite: () => void;
}) {
  const {
    currentSite,
    screen,
    setScreen,
    userRole,
    currentUser,
    logout,
    clearCurrentSite,
  } = props;

  const canOpenAdmin =
    userRole === "developer" ||
    userRole === "site_manager" ||
    userRole === "site_sub_manager";

  return (
    <div
      style={{
        ...cardStyle,
        marginBottom: 16,
        display: "flex",
        flexWrap: "wrap",
        gap: 8,
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontWeight: 800, fontSize: 20 }}>QR 안전관리 시스템</div>
        <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
          {currentSite
            ? `현재 사업장: ${currentSite.siteName} / 코드: ${currentSite.siteCode}`
            : "사업장을 선택하지 않았습니다."}
        </div>
        {currentSite &&
          currentUser &&
          currentUser.siteId === currentSite.id && (
            <div style={{ fontSize: 12, color: "#0f766e", marginTop: 4 }}>
              로그인 사용자: {currentUser.name} ({currentUser.department} /{" "}
              {currentUser.position})
            </div>
          )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {currentSite && (
          <>
            {currentUser && currentUser.siteId === currentSite.id ? (
              <button
                style={{
                  ...smallButtonStyle,
                  background: "#38bdf8",
                  color: "white",
                  border: "none",
                }}
                onClick={logout}
              >
                사업장 로그아웃
              </button>
            ) : (
              <button
                style={{
                  ...smallButtonStyle,
                  background: "#38bdf8",
                  color: "white",
                  border: "none",
                }}
                onClick={() => setScreen("siteauth")}
              >
                사업장 로그인
              </button>
            )}

            <button
              style={{
                ...smallButtonStyle,
                background: screen === "msds" ? "#fef3c7" : "#f8fafc",
              }}
              onClick={() => setScreen("msds")}
            >
              MSDS
            </button>

            <button
              style={{
                ...smallButtonStyle,
                background: screen === "safetyinfo" ? "#ede9fe" : "#f8fafc",
              }}
              onClick={() => setScreen("safetyinfo")}
            >
              안전정보
            </button>

            <button
              style={{
                ...smallButtonStyle,
                background: screen === "goodcatch" ? "#dcfce7" : "#f8fafc",
              }}
              onClick={() => setScreen("goodcatch")}
            >
              안전제안
            </button>

            <button
              style={{
                ...smallButtonStyle,
                background: screen === "nearmiss" ? "#dbeafe" : "#f8fafc",
              }}
              onClick={() => setScreen("nearmiss")}
            >
              아차사고
            </button>
          </>
        )}

        <button style={smallButtonStyle} onClick={clearCurrentSite}>
          홈으로
        </button>

        {canOpenAdmin && (
          <button
            style={{
              ...smallButtonStyle,
              background: screen === "admin" ? "#e2e8f0" : "#f8fafc",
            }}
            onClick={() => setScreen("admin")}
          >
            관리자
          </button>
        )}
      </div>
    </div>
  );
}
function SiteHero(props: { currentSite: BusinessSite | null }) {
  const { currentSite } = props;
  if (!currentSite) return null;

  return (
    <div
      style={{
        ...cardStyle,
        overflow: "hidden",
        padding: 0,
        marginBottom: 16,
      }}
    >
      <div style={{ position: "relative" }}>
        <img
          src={currentSite.backgroundImage || defaultSiteBackground}
          alt={currentSite.siteName}
          style={{
            width: "100%",
            height: 240,
            objectFit: "cover",
            display: "block",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(15,23,42,0.7), rgba(15,23,42,0.15))",
            display: "flex",
            alignItems: "end",
            padding: 20,
            color: "white",
          }}
        >
          <div>
            <div style={{ fontSize: 13, opacity: 0.95 }}>사업장 화면</div>
            <div style={{ fontWeight: 800, fontSize: 28, marginTop: 4 }}>
              {currentSite.siteName}
            </div>
            <div style={{ marginTop: 6, fontSize: 14, opacity: 0.95 }}>
              MSDS와 안전정보는 누구나 조회 가능하며, 안전의견/아차사고는 사업장
              로그인 후 이용 가능합니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportPage(props: {
  type: ReportType;
  currentSite: Site | null;
  form: ReportFormState;
  setForm: React.Dispatch<React.SetStateAction<ReportFormState>>;
  saveReport: (type: ReportType) => void;
  reports: Report[];
  canAccessReports: boolean;
  canManageReports: boolean;
  updateReportField: (id: string, patch: Partial<Report>) => void;
  setScreen: React.Dispatch<React.SetStateAction<Screen>>;
}) {
  const {
    type,
    currentSite,
    form,
    setForm,
    saveReport,
    reports,
    canAccessReports,
    canManageReports,
    updateReportField,
    setScreen,
  } = props;

  const [showWriteForm, setShowWriteForm] = useState(false);

  if (!currentSite) {
    return (
      <div style={cardStyle}>
        <p>먼저 사업장 코드를 입력해 해당 사업장에 접속하세요.</p>

        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button
            style={smallButtonStyle}
            onClick={() => setScreen("siteauth")}
          >
            사업장 화면
          </button>

          <button style={smallButtonStyle} onClick={() => setScreen("home")}>
            메인 화면
          </button>
        </div>
      </div>
    );
  }

  if (!canAccessReports) {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>{reportLabel(type)}</h3>
        <div style={{ color: "#64748b", lineHeight: 1.7 }}>
          {reportLabel(type)} 메뉴는 해당 사업장 직원이 로그인한 경우에만 작성
          및 조회할 수 있습니다.
        </div>
        <div style={{ marginTop: 12 }}>
          <button
            style={{ ...buttonStyle, background: "#0f172a", color: "white" }}
            onClick={() => setScreen("siteauth")}
          >
            사업장 로그인 하러가기
          </button>
        </div>
      </div>
    );
  }

  const filtered = reports
    .filter((r) => r.type === type)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>{reportLabel(type)} 등록 내역</h3>
        {filtered.length === 0 ? (
          <div style={{ color: "#64748b" }}>등록된 내역이 없습니다.</div>
        ) : (
          filtered.map((r) => (
            <div
              key={r.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 12,
                marginBottom: 12,
                background: "#fff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontWeight: 800 }}>{r.title}</div>
                  <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                    {r.date} · {r.reporter} · {r.location} · {r.category}
                  </div>
                </div>
                <div
                  style={{
                    padding: "6px 10px",
                    borderRadius: 999,
                    background:
                      r.status === "조치완료"
                        ? "#dcfce7"
                        : r.status === "조치중"
                        ? "#fef3c7"
                        : "#e2e8f0",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {r.status}
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <strong>내용:</strong> {r.description}
              </div>
              {r.action && (
                <div style={{ marginTop: 6 }}>
                  <strong>개선조치:</strong> {r.action}
                </div>
              )}
              {r.prevention && (
                <div style={{ marginTop: 6 }}>
                  <strong>재발방지:</strong> {r.prevention}
                </div>
              )}

              {canManageReports && (
                <div style={{ marginTop: 10 }}>
                  <select
                    style={{ ...inputStyle, marginBottom: 8 }}
                    value={r.status}
                    onChange={(e) =>
                      updateReportField(r.id, {
                        status: e.target.value as ReportStatus,
                        completedDate:
                          e.target.value === "조치완료"
                            ? new Date().toISOString()
                            : "",
                      })
                    }
                  >
                    <option value="접수">접수</option>
                    <option value="조치중">조치중</option>
                    <option value="조치완료">조치완료</option>
                  </select>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div style={cardStyle}>
        <button
          style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
          onClick={() => setShowWriteForm((prev) => !prev)}
        >
          {showWriteForm ? "글쓰기 닫기" : "글쓰기"}
        </button>

        {showWriteForm && (
          <>
            <h3 style={{ marginTop: 8 }}>{reportLabel(type)} 작성</h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
              }}
            >
              <input
                style={inputStyle}
                placeholder="발생일"
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
              />
              <input
                style={inputStyle}
                placeholder="신고자"
                value={form.reporter}
                onChange={(e) =>
                  setForm((p) => ({ ...p, reporter: e.target.value }))
                }
              />
              <input
                style={inputStyle}
                placeholder="부서"
                value={form.department}
                onChange={(e) =>
                  setForm((p) => ({ ...p, department: e.target.value }))
                }
              />
              <input
                style={inputStyle}
                placeholder="장소"
                value={form.location}
                onChange={(e) =>
                  setForm((p) => ({ ...p, location: e.target.value }))
                }
              />
              <input
                style={inputStyle}
                placeholder="분류"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
              />
              <input
                style={inputStyle}
                placeholder="조치담당자"
                value={form.assignee}
                onChange={(e) =>
                  setForm((p) => ({ ...p, assignee: e.target.value }))
                }
              />
              <input
                style={inputStyle}
                placeholder="제목"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
              />
              <input
                style={inputStyle}
                placeholder="조치기한"
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dueDate: e.target.value }))
                }
              />
            </div>

            <textarea
              style={textareaStyle}
              placeholder="내용"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
            <textarea
              style={textareaStyle}
              placeholder="개선조치"
              value={form.action}
              onChange={(e) =>
                setForm((p) => ({ ...p, action: e.target.value }))
              }
            />
            <textarea
              style={textareaStyle}
              placeholder="재발방지대책"
              value={form.prevention}
              onChange={(e) =>
                setForm((p) => ({ ...p, prevention: e.target.value }))
              }
            />

            <button
              style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
              onClick={() => saveReport(type)}
            >
              저장
            </button>
          </>
        )}
      </div>
    </div>
  );
}
function MsdsPage(props: {
  currentSite: Site | null;
  items: MsdsItem[];
  canEdit: boolean;
  msdsForm: MsdsFormState;
  setMsdsForm: React.Dispatch<React.SetStateAction<MsdsFormState>>;
  msdsFile: File | null;
  setMsdsFile: React.Dispatch<React.SetStateAction<File | null>>;
  saveMsds: () => void;
  editMsds: (item: MsdsItem) => void;
  deleteMsds: (id: string) => void;
  openPdf: (url?: string) => void;
  msdsSearch: string;
  setMsdsSearch: React.Dispatch<React.SetStateAction<string>>;
  msdsCategoryFilter: string;
  setMsdsCategoryFilter: React.Dispatch<React.SetStateAction<string>>;
  selectedMsdsIds: string[];
  toggleMsdsSelection: (id: string) => void;
  printSelectedMsdsQrA4: () => void;
  setScreen: React.Dispatch<React.SetStateAction<Screen>>;
}) {
  const {
    currentSite,
    items,
    canEdit,
    msdsForm,
    setMsdsForm,
    msdsFile,
    setMsdsFile,
    saveMsds,
    editMsds,
    deleteMsds,
    openPdf,
    msdsSearch,
    setMsdsSearch,
    msdsCategoryFilter,
    setMsdsCategoryFilter,
    selectedMsdsIds,
    toggleMsdsSelection,
    printSelectedMsdsQrA4,
    setScreen,
  } = props;

  const [showWriteForm, setShowWriteForm] = useState(false);

  if (!currentSite) {
    return (
      <div style={cardStyle}>
        <p>먼저 사업장 코드를 입력해 해당 사업장에 접속하세요.</p>

        <div
          style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}
        >
          <button
            style={smallButtonStyle}
            onClick={() => setScreen("siteauth")}
          >
            사업장 화면
          </button>

          <button style={smallButtonStyle} onClick={() => setScreen("home")}>
            메인 화면
          </button>
        </div>
      </div>
    );
  }

  const q = msdsSearch.toLowerCase();
  const filtered = items
    .filter((m) => {
      const categoryLabel =
        m.category === "기타" && m.customCategory
          ? `기타(${m.customCategory})`
          : m.category;

      const matchesText = [
        m.material,
        m.revision,
        m.manufacturer,
        m.category,
        m.customCategory || "",
        m.fileName || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);

      const matchesCategory =
        msdsCategoryFilter === "전체" ||
        categoryLabel === msdsCategoryFilter ||
        m.category === msdsCategoryFilter;

      return matchesText && matchesCategory;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>MSDS 조회</h3>

        <input
          style={inputStyle}
          placeholder="물질명 / 제조사 / 분류 검색"
          value={msdsSearch}
          onChange={(e) => setMsdsSearch(e.target.value)}
        />

        <select
          style={inputStyle}
          value={msdsCategoryFilter}
          onChange={(e) => setMsdsCategoryFilter(e.target.value)}
        >
          <option value="전체">전체</option>
          <option value="페인트">페인트</option>
          <option value="윤활유">윤활유</option>
          <option value="접착제">접착제</option>
          <option value="기타">기타</option>
        </select>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            style={{ ...buttonStyle, background: "#111827", color: "white" }}
            onClick={printSelectedMsdsQrA4}
          >
            선택 MSDS QR A4 일괄 출력
          </button>

          {canEdit && (
            <button
              style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
              onClick={() => {
                setMsdsForm({
                  material: "",
                  revision: "",
                  storageLocation: "",
                  manufacturer: "",
                  category: "페인트",
                  customCategory: "",
                });
                setMsdsFile(null);
                setShowWriteForm(true);
              }}
            >
              MSDS 추가
            </button>
          )}
        </div>
      </div>

      {canEdit && showWriteForm && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            {msdsForm.id ? "MSDS 수정" : "MSDS 등록"}
          </h3>

          <input
            style={inputStyle}
            placeholder="물질명"
            value={msdsForm.material}
            onChange={(e) =>
              setMsdsForm((p) => ({ ...p, material: e.target.value }))
            }
          />

          <input
            style={inputStyle}
            type="date"
            value={msdsForm.revision}
            onChange={(e) =>
              setMsdsForm((p) => ({ ...p, revision: e.target.value }))
            }
          />
          <input
            style={inputStyle}
            placeholder="보관장소"
            value={msdsForm.storageLocation}
            onChange={(e) =>
              setMsdsForm((p) => ({ ...p, storageLocation: e.target.value }))
            }
          />
          <input
            style={inputStyle}
            placeholder="제조사"
            value={msdsForm.manufacturer}
            onChange={(e) =>
              setMsdsForm((p) => ({ ...p, manufacturer: e.target.value }))
            }
          />

          <select
            style={inputStyle}
            value={msdsForm.category}
            onChange={(e) =>
              setMsdsForm((p) => ({ ...p, category: e.target.value }))
            }
          >
            <option value="페인트">페인트</option>
            <option value="윤활유">윤활유</option>
            <option value="접착제">접착제</option>
            <option value="기타">기타</option>
          </select>

          {msdsForm.category === "기타" && (
            <input
              style={inputStyle}
              placeholder="분류 직접입력"
              value={msdsForm.customCategory}
              onChange={(e) =>
                setMsdsForm((p) => ({ ...p, customCategory: e.target.value }))
              }
            />
          )}

          <input
            style={inputStyle}
            type="file"
            accept="application/pdf"
            onChange={(e) => setMsdsFile(e.target.files?.[0] || null)}
          />

          {msdsFile && (
            <div style={{ fontSize: 13, color: "#374151" }}>
              선택 파일: {msdsFile.name}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
              onClick={async () => {
                await saveMsds();
                setShowWriteForm(false);
              }}
            >
              저장
            </button>

            <button
              style={smallButtonStyle}
              onClick={() => {
                setShowWriteForm(false);
                setMsdsFile(null);
              }}
            >
              취소
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gap: 10 }}>
        {filtered.length === 0 ? (
          <div style={cardStyle}>등록된 MSDS가 없습니다.</div>
        ) : (
          filtered.map((m) => {
            const checked = selectedMsdsIds.includes(m.id);

            return (
              <div key={m.id} style={cardStyle}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>
                  {m.material}
                </div>

                <div style={{ fontSize: 13, color: "#374151", marginTop: 6 }}>
                  개정일자: {m.revision || "-"}
                </div>
                <div style={{ fontSize: 13, color: "#374151" }}>
                  보관장소: {m.storageLocation || "-"}
                </div>
                <div style={{ fontSize: 13, color: "#374151" }}>
                  제조사: {m.manufacturer || "-"}
                </div>
                <div style={{ fontSize: 13, color: "#374151" }}>
                  분류:{" "}
                  {m.category === "기타" && m.customCategory
                    ? m.customCategory
                    : m.category || "-"}
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    marginTop: 10,
                  }}
                >
                  <label
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMsdsSelection(m.id)}
                    />
                    QR 선택
                  </label>

                  {(m.pdfUrl || m.pdfDataUrl) && (
                    <button
                      style={smallButtonStyle}
                      onClick={() =>
                        openPdf(m.pdfUrl ? encodeURI(m.pdfUrl) : m.pdfDataUrl)
                      }
                    >
                      보기
                    </button>
                  )}

                  {canEdit && (
                    <>
                      <button
                        style={smallButtonStyle}
                        onClick={() => {
                          editMsds(m);
                          setShowWriteForm(true);
                        }}
                      >
                        수정
                      </button>
                      <button
                        style={smallButtonStyle}
                        onClick={() => deleteMsds(m.id)}
                      >
                        삭제
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function SafetyInfoPage(props: {
  currentSite: Site | null;
  items: SafetyInfo[];
  canEdit: boolean;
  safetyInfoForm: SafetyInfoFormState;
  setSafetyInfoForm: React.Dispatch<React.SetStateAction<SafetyInfoFormState>>;
  safetyInfoFile: File | null;
  setSafetyInfoFile: React.Dispatch<React.SetStateAction<File | null>>;
  saveSafetyInfo: () => void;
  safetyInfoSearch: string;
  setSafetyInfoSearch: React.Dispatch<React.SetStateAction<string>>;
  openPdf: (url?: string) => void;
  deleteSafetyInfo: (id: string) => void;
  setScreen: React.Dispatch<React.SetStateAction<Screen>>;
}) {
  const {
    currentSite,
    items,
    canEdit,
    safetyInfoForm,
    setSafetyInfoForm,
    safetyInfoFile,
    setSafetyInfoFile,
    saveSafetyInfo,
    safetyInfoSearch,
    setSafetyInfoSearch,
    openPdf,
    deleteSafetyInfo,
    setScreen,
  } = props;

  const [showWriteForm, setShowWriteForm] = useState(false);

  if (!currentSite) {
    return (
      <div style={cardStyle}>
        <p>먼저 사업장 코드를 입력해 해당 사업장에 접속하세요.</p>

        <div
          style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}
        >
          <button
            style={smallButtonStyle}
            onClick={() => setScreen("siteauth")}
          >
            사업장 화면
          </button>

          <button style={smallButtonStyle} onClick={() => setScreen("home")}>
            메인 화면
          </button>
        </div>
      </div>
    );
  }

  const q = safetyInfoSearch.toLowerCase();
  const filtered = items
    .filter((item) =>
      [item.title, item.description, item.fileName || "", item.createdBy]
        .join(" ")
        .toLowerCase()
        .includes(q)
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>안전정보 조회</h3>
        <input
          style={inputStyle}
          placeholder="제목 / 설명 / 파일명 검색"
          value={safetyInfoSearch}
          onChange={(e) => setSafetyInfoSearch(e.target.value)}
        />
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>안전정보 목록</h3>
        {filtered.length === 0 ? (
          <div style={{ color: "#64748b" }}>등록된 안전정보가 없습니다.</div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <div style={{ fontWeight: 800 }}>{item.title}</div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                등록자: {item.createdBy} · 등록일: {item.createdAt.slice(0, 10)}
              </div>
              <div style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
                {item.description}
              </div>
              <div style={{ marginTop: 10 }}>
                {item.fileDataUrl && (
                  <button
                    style={smallButtonStyle}
                    onClick={() => {
                      if (item.fileType?.startsWith("image/")) {
                        window.open(item.fileDataUrl, "_blank");
                      } else {
                        openPdf(item.fileDataUrl);
                      }
                    }}
                  >
                    파일 열기
                  </button>
                )}
                {item.fileDataUrl && item.fileName && (
                  <button
                    style={smallButtonStyle}
                    onClick={() =>
                      downloadDataUrl(item.fileDataUrl!, item.fileName!)
                    }
                  >
                    다운로드
                  </button>
                )}
                {canEdit && (
                  <button
                    style={smallButtonStyle}
                    onClick={() => deleteSafetyInfo(item.id)}
                  >
                    삭제
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {canEdit && (
        <div style={cardStyle}>
          <button
            style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
            onClick={() => setShowWriteForm((prev) => !prev)}
          >
            {showWriteForm ? "글쓰기 닫기" : "글쓰기"}
          </button>

          {showWriteForm && (
            <>
              <h3 style={{ marginTop: 8 }}>안전정보 등록</h3>
              <input
                style={inputStyle}
                placeholder="제목"
                value={safetyInfoForm.title}
                onChange={(e) =>
                  setSafetyInfoForm((p) => ({ ...p, title: e.target.value }))
                }
              />
              <textarea
                style={textareaStyle}
                placeholder="설명"
                value={safetyInfoForm.description}
                onChange={(e) =>
                  setSafetyInfoForm((p) => ({
                    ...p,
                    description: e.target.value,
                  }))
                }
              />
              <input
                style={inputStyle}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setSafetyInfoFile(e.target.files?.[0] || null)}
              />
              {safetyInfoFile && (
                <div
                  style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}
                >
                  선택 파일: {safetyInfoFile.name}
                </div>
              )}
              <button
                style={{
                  ...buttonStyle,
                  background: "#0f766e",
                  color: "white",
                }}
                onClick={saveSafetyInfo}
              >
                저장
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
function SiteAuthPage(props: {
  currentSite: Site | null;
  loginId: string;
  setLoginId: React.Dispatch<React.SetStateAction<string>>;
  loginPw: string;
  setLoginPw: React.Dispatch<React.SetStateAction<string>>;
  siteLogin: () => void;
  signupForm: SignupFormState;
  setSignupForm: React.Dispatch<React.SetStateAction<SignupFormState>>;
  checkDuplicateId: () => void;
  isIdChecked: boolean;
  isIdAvailable: boolean | null;
  submitSignupRequest: () => void;
  setScreen: React.Dispatch<React.SetStateAction<Screen>>;
}) {
  const {
    currentSite,
    loginId,
    setLoginId,
    loginPw,
    setLoginPw,
    siteLogin,
    signupForm,
    setSignupForm,
    checkDuplicateId,
    isIdChecked,
    isIdAvailable,
    submitSignupRequest,
    setScreen,
  } = props;

  if (!currentSite) {
    return (
      <div style={cardStyle}>
        <p>먼저 사업장 코드를 입력해 해당 사업장에 접속하세요.</p>

        <div
          style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}
        >
          <button
            style={smallButtonStyle}
            onClick={() => setScreen("siteauth")}
          >
            사업장 화면
          </button>

          <button style={smallButtonStyle} onClick={() => setScreen("home")}>
            메인 화면
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "1fr 1fr" }}>
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>사업장 로그인</h3>
        <div style={{ fontSize: 13, color: "#64748b", marginBottom: 10 }}>
          대상 사업장: {currentSite.siteName}
        </div>
        <input
          style={inputStyle}
          placeholder="ID"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
        />
        <input
          style={inputStyle}
          placeholder="비밀번호"
          type="password"
          value={loginPw}
          onChange={(e) => setLoginPw(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") siteLogin();
          }}
        />
        <button
          style={{ ...buttonStyle, background: "#0f172a", color: "white" }}
          onClick={siteLogin}
        >
          로그인
        </button>
        <div style={{ fontSize: 12, color: "#64748b" }}>
          승인된 해당 사업장 직원 계정만 로그인할 수 있습니다.
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>계정 생성 신청</h3>

        <input
          style={inputStyle}
          placeholder="이름"
          value={signupForm.name}
          onChange={(e) =>
            setSignupForm((p) => ({ ...p, name: e.target.value }))
          }
        />
        <input
          style={inputStyle}
          placeholder="전화번호"
          value={signupForm.phone}
          onChange={(e) =>
            setSignupForm((p) => ({ ...p, phone: e.target.value }))
          }
        />
        <input
          style={inputStyle}
          placeholder="부서"
          value={signupForm.department}
          onChange={(e) =>
            setSignupForm((p) => ({ ...p, department: e.target.value }))
          }
        />
        <input
          style={inputStyle}
          placeholder="직급"
          value={signupForm.position}
          onChange={(e) =>
            setSignupForm((p) => ({ ...p, position: e.target.value }))
          }
        />

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: 8 }}
        >
          <input
            style={inputStyle}
            placeholder="ID"
            value={signupForm.loginId}
            onChange={(e) =>
              setSignupForm((p) => ({ ...p, loginId: e.target.value }))
            }
          />
          <button
            style={{ ...buttonStyle, marginBottom: 10 }}
            onClick={checkDuplicateId}
          >
            중복검사
          </button>
        </div>

        {signupForm.loginId.trim() && (
          <div
            style={{
              fontSize: 12,
              marginBottom: 10,
              color:
                isIdAvailable === null
                  ? "#64748b"
                  : isIdAvailable
                  ? "#166534"
                  : "#b91c1c",
            }}
          >
            {isIdAvailable === null
              ? "ID 중복검사를 진행하세요."
              : isIdAvailable
              ? isIdChecked
                ? "사용 가능한 ID입니다."
                : "ID 중복검사를 진행하세요."
              : "이미 사용 중인 ID입니다."}
          </div>
        )}

        <input
          style={inputStyle}
          placeholder="비밀번호"
          type="password"
          value={signupForm.loginPw}
          onChange={(e) =>
            setSignupForm((p) => ({ ...p, loginPw: e.target.value }))
          }
        />
        <input
          style={inputStyle}
          placeholder="비밀번호 확인"
          type="password"
          value={signupForm.loginPwConfirm}
          onChange={(e) =>
            setSignupForm((p) => ({ ...p, loginPwConfirm: e.target.value }))
          }
        />

        <button
          style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
          onClick={submitSignupRequest}
        >
          계정 생성 신청
        </button>

        <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>
          계정은 즉시 생성되지 않고, 사업장 관리자가 승인해야 로그인할 수
          있습니다.
        </div>
      </div>
    </div>
  );
}
function DashboardPanel(props: {
  summary: DashboardSummary;
  dashboardSiteFilter: string;
  setDashboardSiteFilter: React.Dispatch<React.SetStateAction<string>>;
  sites: BusinessSite[];
}) {
  const { summary, dashboardSiteFilter, setDashboardSiteFilter, sites } = props;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>대시보드</h3>
        <select
          style={inputStyle}
          value={dashboardSiteFilter}
          onChange={(e) => setDashboardSiteFilter(e.target.value)}
        >
          <option value="ALL">전체 사업장</option>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
            gap: 12,
          }}
        >
          <StatCard label="총 신고" value={summary.total} />
          <StatCard label="미완료" value={summary.incomplete} />
          <StatCard label="기한초과" value={summary.overdue} />
          <StatCard label="사업장 수" value={summary.bySite.length} />
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>사업장별 통계</h3>
        {summary.bySite.length === 0 ? (
          <div style={{ color: "#64748b" }}>데이터가 없습니다.</div>
        ) : (
          summary.bySite.map((row) => (
            <div
              key={row.siteId}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <span>{row.siteName}</span>
              <strong>{row.count}건</strong>
            </div>
          ))
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <SimpleListCard title="장소별 통계" rows={summary.byLocation} />
        <SimpleListCard title="분류별 통계" rows={summary.byCategory} />
      </div>
    </div>
  );
}

function StatCard(props: { label: string; value: string | number }) {
  return (
    <div
      style={{
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        padding: 16,
        background: "#f8fafc",
      }}
    >
      <div style={{ fontSize: 13, color: "#64748b" }}>{props.label}</div>
      <div style={{ fontWeight: 800, fontSize: 28, marginTop: 8 }}>
        {props.value}
      </div>
    </div>
  );
}

function SimpleListCard(props: { title: string; rows: [string, number][] }) {
  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0 }}>{props.title}</h3>
      {props.rows.length === 0 ? (
        <div style={{ color: "#64748b" }}>데이터가 없습니다.</div>
      ) : (
        props.rows.map(([label, count]) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 0",
              borderBottom: "1px solid #e2e8f0",
            }}
          >
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
        ))
      )}
    </div>
  );
}

function ReportsAdminPanel(props: {
  reports: Report[];
  siteNameById: (id: string) => string;
}) {
  const { reports, siteNameById } = props;
  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0 }}>전체 신고 현황</h3>
      {reports.length === 0 ? (
        <div style={{ color: "#64748b" }}>신고가 없습니다.</div>
      ) : (
        reports
          .slice()
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map((r) => (
            <div
              key={r.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <div style={{ fontWeight: 800 }}>{r.title}</div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                {siteNameById(r.siteId)} · {reportLabel(r.type)} · {r.date} ·{" "}
                {r.status}
              </div>
              <div style={{ marginTop: 8 }}>{r.description}</div>
            </div>
          ))
      )}
    </div>
  );
}

function SitesPanel(props: {
  data: AppData;
  isDeveloper: boolean;
  createSiteWithManager: (params: {
    siteName: string;
    managerName: string;
    managerLoginId: string;
    managerLoginPw: string;
  }) => void;
  deleteSite: (siteId: string) => void;
  openSiteAsDeveloper: (siteId: string) => void;
}) {
  const {
    data,
    isDeveloper,
    createSiteWithManager,
    deleteSite,
    openSiteAsDeveloper,
  } = props;

  const [siteName, setSiteName] = useState("");
  const [managerName, setManagerName] = useState("");
  const [managerLoginId, setManagerLoginId] = useState("");
  const [managerLoginPw, setManagerLoginPw] = useState("");

  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0 }}>사업장 관리</h3>

      {!isDeveloper && (
        <div style={{ color: "#64748b", marginBottom: 10 }}>
          회사 관리자만 사업장 생성/삭제가 가능합니다.
        </div>
      )}

      {isDeveloper && (
        <>
          <div
            style={{
              fontSize: 12,
              color: "#64748b",
              marginBottom: 12,
            }}
          >
            사업장 카드를 더블클릭하면 개발자 권한을 유지한 채 해당 사업장
            화면으로 들어갑니다.
          </div>

          <input
            style={inputStyle}
            placeholder="사업장명"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="사업장 관리자 이름"
            value={managerName}
            onChange={(e) => setManagerName(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="사업장 관리자 로그인 ID"
            value={managerLoginId}
            onChange={(e) => setManagerLoginId(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="사업장 관리자 비밀번호"
            value={managerLoginPw}
            onChange={(e) => setManagerLoginPw(e.target.value)}
          />

          <button
            style={{
              ...buttonStyle,
              background: "#0f766e",
              color: "white",
              marginBottom: 16,
            }}
            onClick={() => {
              createSiteWithManager({
                siteName,
                managerName,
                managerLoginId,
                managerLoginPw,
              });
              setSiteName("");
              setManagerName("");
              setManagerLoginId("");
              setManagerLoginPw("");
            }}
          >
            사업장 + 관리자 생성
          </button>
        </>
      )}

      {data.sites.map((site) => (
        <div
          key={site.id}
          onDoubleClick={() => {
            if (isDeveloper) openSiteAsDeveloper(site.id);
          }}
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            padding: 12,
            marginBottom: 10,
            cursor: isDeveloper ? "pointer" : "default",
            background: isDeveloper ? "#f8fafc" : "#ffffff",
          }}
          title={
            isDeveloper
              ? "더블클릭하면 개발자 권한 유지 상태로 사업장 화면으로 이동"
              : ""
          }
        >
          <div style={{ fontWeight: 800 }}>{site.name}</div>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
            사업장 코드: {site.siteCode}
          </div>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
            상태: {site.active ? "사용" : "중지"}
          </div>

          {isDeveloper && (
            <div style={{ marginTop: 8 }}>
              <button
                style={smallButtonStyle}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSite(site.id);
                }}
              >
                삭제
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AccountsPanel(props: {
  data: AppData;
  currentUser: User | null;
  userRole: UserRole;
  currentSiteId: string | null;
  createSubManager: (params: {
    name: string;
    loginId: string;
    loginPw: string;
  }) => void;
  toggleUserActive: (userId: string) => void;
  approveUser: (userId: string) => void;
  rejectUser: (userId: string) => void;
  siteNameById: (id: string | null) => string;
}) {
  const {
    data,
    currentUser,
    userRole,
    currentSiteId,
    createSubManager,
    toggleUserActive,
    approveUser,
    rejectUser,
    siteNameById,
  } = props;

  const [name, setName] = useState("");
  const [loginId, setLoginId] = useState("");
  const [loginPw, setLoginPw] = useState("");

  const visibleUsers =
    userRole === "developer"
      ? data.users
      : data.users.filter((u) => u.siteId === currentSiteId);

  const canApprove = userRole === "developer" || userRole === "site_manager";

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {userRole === "site_manager" && currentSiteId && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>사업장 추가 관리자 생성</h3>
          <input
            style={inputStyle}
            placeholder="이름"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="로그인 ID"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="비밀번호"
            value={loginPw}
            onChange={(e) => setLoginPw(e.target.value)}
          />
          <button
            style={{ ...buttonStyle, background: "#0f766e", color: "white" }}
            onClick={() => {
              createSubManager({ name, loginId, loginPw });
              setName("");
              setLoginId("");
              setLoginPw("");
            }}
          >
            추가 관리자 생성
          </button>
        </div>
      )}

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>계정 목록</h3>
        {visibleUsers.map((u) => (
          <div
            key={u.id}
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: 12,
              marginBottom: 10,
            }}
          >
            <div style={{ fontWeight: 800 }}>
              {u.name}{" "}
              {currentUser?.id === u.id && (
                <span style={{ fontSize: 12, color: "#0f766e" }}>
                  (현재 로그인)
                </span>
              )}
            </div>

            <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
              권한: {u.role} · 사업장: {siteNameById(u.siteId)} · ID:{" "}
              {u.loginId}
            </div>
            <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
              부서: {u.department || "-"} · 직급: {u.position || "-"} ·
              전화번호: {u.phone || "-"}
            </div>
            <div style={{ fontSize: 13, marginTop: 4 }}>
              승인상태:{" "}
              <strong
                style={{
                  color:
                    u.approvalStatus === "approved"
                      ? "#166534"
                      : u.approvalStatus === "pending"
                      ? "#b45309"
                      : "#b91c1c",
                }}
              >
                {u.approvalStatus === "approved"
                  ? "승인완료"
                  : u.approvalStatus === "pending"
                  ? "승인대기"
                  : "반려"}
              </strong>
            </div>

            <div style={{ marginTop: 8 }}>
              {(userRole === "developer" ||
                (userRole === "site_manager" &&
                  u.siteId === currentSiteId &&
                  u.role === "site_sub_manager")) && (
                <button
                  style={smallButtonStyle}
                  onClick={() => toggleUserActive(u.id)}
                >
                  {u.active ? "비활성화" : "활성화"}
                </button>
              )}

              {canApprove &&
                u.role === "site_employee" &&
                u.approvalStatus === "pending" &&
                (userRole === "developer" || u.siteId === currentSiteId) && (
                  <>
                    <button
                      style={{
                        ...smallButtonStyle,
                        background: "#dcfce7",
                        border: "1px solid #86efac",
                      }}
                      onClick={() => approveUser(u.id)}
                    >
                      승인
                    </button>
                    <button
                      style={{
                        ...smallButtonStyle,
                        background: "#fee2e2",
                        border: "1px solid #fca5a5",
                      }}
                      onClick={() => rejectUser(u.id)}
                    >
                      반려
                    </button>
                  </>
                )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BackgroundPanel(props: {
  userRole: UserRole;
  currentSite: Site | null;
  data: AppData;
  updateHomeImage: (url: string) => void;
  updateSiteBackground: (url: string) => void;
}) {
  const { userRole, currentSite, data, updateHomeImage, updateSiteBackground } =
    props;

  async function handleHomeImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    updateHomeImage(dataUrl);
  }

  async function handleSiteImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    updateSiteBackground(dataUrl);
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {userRole === "developer" && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>메인 화면 배경 이미지 수정</h3>
          <input
            style={inputStyle}
            type="file"
            accept="image/*"
            onChange={handleHomeImageFile}
          />
          <div style={{ fontSize: 12, color: "#64748b" }}>
            JPG, PNG 등 이미지 파일 업로드 가능
          </div>
          <div style={{ marginTop: 12 }}>
            <img
              src={data.homeImage}
              alt="메인 배경 미리보기"
              style={{
                width: "100%",
                maxHeight: 220,
                objectFit: "cover",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
              }}
            />
          </div>
        </div>
      )}

      {(userRole === "developer" ||
        userRole === "site_manager" ||
        userRole === "site_sub_manager") &&
        currentSite && (
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>사업장 배경 이미지 수정</h3>
            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 8 }}>
              대상 사업장: {currentSite.siteName}
            </div>
            <input
              style={inputStyle}
              type="file"
              accept="image/*"
              onChange={handleSiteImageFile}
            />
            <div style={{ fontSize: 12, color: "#64748b" }}>
              JPG, PNG 등 이미지 파일 업로드 가능
            </div>
            <div style={{ marginTop: 12 }}>
              <img
                src={currentSite.backgroundImage || defaultSiteBackground}
                alt="사업장 배경 미리보기"
                style={{
                  width: "100%",
                  maxHeight: 220,
                  objectFit: "cover",
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                }}
              />
            </div>
          </div>
        )}
    </div>
  );
}
function AdminLogin(props: {
  loginId: string;
  setLoginId: React.Dispatch<React.SetStateAction<string>>;
  loginPw: string;
  setLoginPw: React.Dispatch<React.SetStateAction<string>>;
  adminLogin: () => void;
  setScreen: React.Dispatch<React.SetStateAction<Screen>>;
}) {
  const { loginId, setLoginId, loginPw, setLoginPw, adminLogin, setScreen } =
    props;

  return (
    <div style={{ ...cardStyle, maxWidth: 520, margin: "0 auto" }}>
      <h3 style={{ marginTop: 0 }}>관리자 로그인</h3>
      <input
        style={inputStyle}
        placeholder="로그인 ID"
        value={loginId}
        onChange={(e) => setLoginId(e.target.value)}
      />
      <input
        style={inputStyle}
        placeholder="비밀번호"
        type="password"
        value={loginPw}
        onChange={(e) => setLoginPw(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") adminLogin();
        }}
      />
      <button
        style={{ ...buttonStyle, background: "#0f172a", color: "white" }}
        onClick={adminLogin}
      >
        로그인
      </button>
      <button style={buttonStyle} onClick={() => setScreen("home")}>
        메인 화면
      </button>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<AppData>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    try {
      return JSON.parse(raw) as AppData;
    } catch {
      return defaultData;
    }
  });

  const [screen, setScreen] = useState<Screen>("home");
  const [adminTab, setAdminTab] = useState<AdminTab>("dashboard");

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>("none");
  const [currentSiteId, setCurrentSiteId] = useState<string | null>(null);

  const [siteCodeInput, setSiteCodeInput] = useState("");
  const [rememberSiteCode, setRememberSiteCode] = useState(false);

  const [loginId, setLoginId] = useState("");
  const [loginPw, setLoginPw] = useState("");

  const [reportForm, setReportForm] = useState<ReportFormState>({
    date: today,
    reporter: "",
    department: "",
    location: "",
    category: "",
    title: "",
    description: "",
    action: "",
    assignee: "",
    dueDate: "",
    prevention: "",
  });

  const [msdsForm, setMsdsForm] = useState<MsdsFormState>({
    material: "",
    revision: "",
    storageLocation: "",
    manufacturer: "",
    category: "페인트",
    customCategory: "",
  });
  const [msdsFile, setMsdsFile] = useState<File | null>(null);
  const [msdsSearch, setMsdsSearch] = useState("");
  const [msdsCategoryFilter, setMsdsCategoryFilter] = useState("전체");
  const [selectedMsdsIds, setSelectedMsdsIds] = useState<string[]>([]);

  const [safetyInfoForm, setSafetyInfoForm] = useState<SafetyInfoFormState>({
    title: "",
    description: "",
  });
  const [safetyInfoFile, setSafetyInfoFile] = useState<File | null>(null);
  const [safetyInfoSearch, setSafetyInfoSearch] = useState("");

  const [dashboardSiteFilter, setDashboardSiteFilter] = useState("ALL");

  const [signupForm, setSignupForm] = useState<SignupFormState>({
    name: "",
    phone: "",
    department: "",
    position: "",
    loginId: "",
    loginPw: "",
    loginPwConfirm: "",
  });
  const [isIdChecked, setIsIdChecked] = useState(false);
  const [isIdAvailable, setIsIdAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    const raw = localStorage.getItem(SITE_CODE_PREF_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as {
        rememberSiteCode?: boolean;
        siteCodeInput?: string;
      };

      const checked = !!parsed.rememberSiteCode;
      setRememberSiteCode(checked);

      if (checked && parsed.siteCodeInput) {
        setSiteCodeInput(String(parsed.siteCodeInput).toUpperCase());
      }
    } catch {
      console.error("사업장 코드 자동완성 설정 로드 실패");
    }
  }, []);

  useEffect(() => {
    if (rememberSiteCode) {
      localStorage.setItem(
        SITE_CODE_PREF_KEY,
        JSON.stringify({
          rememberSiteCode: true,
          siteCodeInput,
        })
      );
    } else {
      localStorage.removeItem(SITE_CODE_PREF_KEY);
    }
  }, [rememberSiteCode, siteCodeInput]);

  useEffect(() => {
    setIsIdChecked(false);
    setIsIdAvailable(null);
  }, [signupForm.loginId]);

  const currentUser =
    data.users.find((u) => u.id === currentUserId && u.active) || null;
  const currentSite =
    data.sites.find((s) => s.id === currentSiteId && s.active) || null;

  const isDeveloper = userRole === "developer";
  const canEditOwnSiteMsdsSafety =
    userRole === "developer" ||
    ((userRole === "site_manager" || userRole === "site_sub_manager") &&
      !!currentSiteId &&
      currentUser?.siteId === currentSiteId);

  const canAccessReports =
    !!currentSiteId &&
    !!currentUser &&
    currentUser.siteId === currentSiteId &&
    currentUser.active &&
    currentUser.approvalStatus === "approved";

  const canManageReports =
    !!currentSiteId &&
    !!currentUser &&
    currentUser.siteId === currentSiteId &&
    currentUser.approvalStatus === "approved" &&
    (userRole === "site_manager" ||
      userRole === "site_sub_manager" ||
      userRole === "developer");

  const visibleReports = useMemo(
    () =>
      data.reports.filter((r) =>
        currentSiteId ? r.siteId === currentSiteId : false
      ),
    [data.reports, currentSiteId]
  );

  const visibleMsds = useMemo(
    () =>
      data.msdsItems.filter((m) =>
        currentSiteId ? m.siteId === currentSiteId : false
      ),
    [data.msdsItems, currentSiteId]
  );

  const visibleSafetyInfo = useMemo(
    () =>
      data.safetyInfoItems.filter((i) =>
        currentSiteId ? i.siteId === currentSiteId : false
      ),
    [data.safetyInfoItems, currentSiteId]
  );

  function siteNameById(id: string | null) {
    if (!id) return "공통";
    return data.sites.find((s) => s.id === id)?.name || id;
  }

  function makeSiteCode(siteName: string) {
    const cleaned = siteName
      .replace(/\s+/g, "")
      .replace(/[^a-zA-Z0-9가-힣]/g, "")
      .slice(0, 8)
      .toUpperCase();

    const serial = String(data.sites.length + 1).padStart(2, "0");
    return `${cleaned || "SITE"}${serial}`;
  }

  function adminLogin() {
    const found = data.users.find(
      (u) =>
        u.active &&
        u.approvalStatus === "approved" &&
        u.loginId === loginId.trim() &&
        u.loginPw === loginPw.trim() &&
        (u.role === "developer" ||
          u.role === "site_manager" ||
          u.role === "site_sub_manager")
    );

    if (!found) {
      alert("관리자 로그인 정보가 올바르지 않습니다.");
      return;
    }

    setCurrentUserId(found.id);
    setUserRole(found.role);

    if (found.siteId) {
      setCurrentSiteId(found.siteId);
    }

    setLoginId("");
    setLoginPw("");
    setScreen("admin");
  }

  function siteLogin() {
    if (!currentSiteId) {
      alert("먼저 사업장 코드를 입력하세요.");
      return;
    }

    const found = data.users.find(
      (u) =>
        u.active &&
        u.approvalStatus === "approved" &&
        u.siteId === currentSiteId &&
        u.loginId === loginId.trim() &&
        u.loginPw === loginPw.trim()
    );

    if (!found) {
      const pending = data.users.find(
        (u) =>
          u.siteId === currentSiteId &&
          u.loginId === loginId.trim() &&
          u.loginPw === loginPw.trim() &&
          u.approvalStatus === "pending"
      );
      if (pending) {
        alert("이 계정은 아직 승인대기 상태입니다.");
        return;
      }

      alert("사업장 로그인 정보가 올바르지 않습니다.");
      return;
    }

    setCurrentUserId(found.id);
    setUserRole(found.role);
    setLoginId("");
    setLoginPw("");
    setScreen("msds");
    alert(`${found.name}님 로그인되었습니다.`);
  }

  function logout() {
    setCurrentUserId(null);
    setUserRole("none");
    setLoginId("");
    setLoginPw("");
    setScreen(currentSiteId ? "msds" : "home");
  }

  function openSiteByCode() {
    const code = siteCodeInput.trim().toUpperCase();

    if (!code) {
      alert("사업장 코드를 입력하세요.");
      return;
    }

    const matchedSite = data.sites.find(
      (site) => site.active && site.siteCode.toUpperCase() === code
    );

    if (!matchedSite) {
      alert("일치하는 사업장 코드가 없습니다.");
      return;
    }

    setCurrentSiteId(matchedSite.id);

    if (rememberSiteCode) {
      localStorage.setItem(
        SITE_CODE_PREF_KEY,
        JSON.stringify({
          rememberSiteCode: true,
          siteCodeInput: matchedSite.siteCode,
        })
      );
    }

    setScreen("msds");
  }

  function openSiteAsDeveloper(siteId: string) {
    const site = data.sites.find((s) => s.id === siteId && s.active);
    if (!site) {
      alert("유효한 사업장이 아닙니다.");
      return;
    }

    setCurrentSiteId(site.id);
    setSiteCodeInput(site.siteCode);

    if (rememberSiteCode) {
      localStorage.setItem(
        SITE_CODE_PREF_KEY,
        JSON.stringify({
          rememberSiteCode: true,
          siteCodeInput: site.siteCode,
        })
      );
    }

    setScreen("msds");
  }

  function clearCurrentSite() {
    setCurrentSiteId(null);
    setScreen("home");

    if (!rememberSiteCode) {
      setSiteCodeInput("");
      localStorage.removeItem(SITE_CODE_PREF_KEY);
    }
  }

  function saveReport(type: ReportType) {
    if (!currentSiteId) {
      alert("먼저 사업장 코드를 입력해 접속하세요.");
      return;
    }

    if (!canAccessReports) {
      alert("해당 사업장 직원 로그인 후 이용할 수 있습니다.");
      return;
    }

    if (
      !reportForm.date ||
      !reportForm.reporter.trim() ||
      !reportForm.title.trim()
    ) {
      alert("발생일, 신고자, 제목은 필수입니다.");
      return;
    }

    const newItem: Report = {
      id: makeId("RPT"),
      siteId: currentSiteId,
      type,
      date: reportForm.date,
      reporter: reportForm.reporter.trim(),
      department: reportForm.department.trim(),
      location: reportForm.location.trim(),
      category: reportForm.category.trim(),
      title: reportForm.title.trim(),
      description: reportForm.description.trim(),
      action: reportForm.action.trim(),
      status: "접수",
      assignee: reportForm.assignee.trim(),
      dueDate: reportForm.dueDate,
      completedDate: "",
      prevention: reportForm.prevention.trim(),
      createdAt: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      reports: [newItem, ...prev.reports],
    }));

    setReportForm({
      date: today,
      reporter: currentUser?.name || "",
      department: currentUser?.department || "",
      location: "",
      category: "",
      title: "",
      description: "",
      action: "",
      assignee: "",
      dueDate: "",
      prevention: "",
    });

    alert(`${reportLabel(type)}를 저장했습니다.`);
  }

  function updateReportField(id: string, patch: Partial<Report>) {
    setData((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }

  async function saveMsds() {
    if (!currentSiteId) {
      alert("먼저 사업장 코드를 입력해 접속하세요.");
      return;
    }

    if (!canEditOwnSiteMsdsSafety) {
      alert("권한이 없습니다.");
      return;
    }

    const finalCategory =
      msdsForm.category === "기타"
        ? msdsForm.customCategory.trim()
        : msdsForm.category.trim();

    if (
      !msdsForm.material.trim() ||
      !msdsForm.revision.trim() ||
      !msdsForm.storageLocation.trim() ||
      !msdsForm.manufacturer.trim() ||
      !finalCategory
    ) {
      alert("물질명, 개정일자, 보관장소, 제조사, 분류를 입력하세요.");
      return;
    }

    if (!msdsFile && !msdsForm.id) {
      alert("파일을 업로드하세요.");
      return;
    }

    let uploadedPdfUrl: string | undefined = undefined;
    let uploadedFileName: string | undefined = undefined;

    if (msdsFile) {
      const fd = new FormData();
      fd.append("file", msdsFile);
      fd.append("material", msdsForm.material.trim());
      fd.append("revision", msdsForm.revision.trim());
      fd.append("storageLocation", msdsForm.storageLocation.trim());
      fd.append("manufacturer", msdsForm.manufacturer.trim());
      fd.append("category", msdsForm.category);
      fd.append(
        "customCategory",
        msdsForm.category === "기타" ? msdsForm.customCategory.trim() : ""
      );
      fd.append("siteId", currentSiteId);

      const res = await fetch(`${API_BASE}/msds`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("MSDS 업로드 실패 응답:", text);
        alert(`MSDS 업로드 실패: ${res.status}`);
        return;
      }

      const saved = await res.json();

      console.log("MSDS 업로드 응답:", saved);

      uploadedPdfUrl =
        saved.pdfUrl || saved.fileUrl || saved.url || saved.publicUrl;
      uploadedFileName = saved.fileName || msdsFile.name;

      if (!uploadedPdfUrl) {
        alert("업로드는 되었지만 pdfUrl이 응답에 없습니다.");
        return;
      }
    }

    if (msdsForm.id) {
      setData((prev) => ({
        ...prev,
        msdsItems: (Array.isArray(prev.msdsItems) ? prev.msdsItems : []).map(
          (m) =>
            m.id === msdsForm.id
              ? {
                  ...m,
                  material: msdsForm.material.trim(),
                  revision: msdsForm.revision.trim(),
                  storageLocation: msdsForm.storageLocation.trim(),
                  manufacturer: msdsForm.manufacturer.trim(),
                  category: msdsForm.category,
                  customCategory:
                    msdsForm.category === "기타"
                      ? msdsForm.customCategory.trim()
                      : "",
                  pdfUrl: uploadedPdfUrl || m.pdfUrl,
                  fileName: uploadedFileName || m.fileName,
                }
              : m
        ),
      }));
      alert("MSDS를 수정했습니다.");
    } else {
      const newItem: MsdsItem = {
        id: makeId("MSDS"),
        siteId: currentSiteId,
        material: msdsForm.material.trim(),
        revision: msdsForm.revision.trim(),
        storageLocation: msdsForm.storageLocation.trim(),
        manufacturer: msdsForm.manufacturer.trim(),
        category: msdsForm.category,
        customCategory:
          msdsForm.category === "기타" ? msdsForm.customCategory.trim() : "",
        pdfUrl: uploadedPdfUrl,
        fileName: uploadedFileName,
        createdAt: new Date().toISOString(),
        createdBy: currentUser?.name || "관리자",
      };

      setData((prev) => ({
        ...prev,
        msdsItems: [
          newItem,
          ...(Array.isArray(prev.msdsItems) ? prev.msdsItems : []),
        ],
      }));
      alert("MSDS를 저장했습니다.");
    }

    setMsdsForm({
      material: "",
      revision: "",
      storageLocation: "",
      manufacturer: "",
      category: "페인트",
      customCategory: "",
    });

    setMsdsFile(null);
  }

  function editMsds(item: MsdsItem) {
    setMsdsForm({
      id: item.id,
      material: item.material,
      revision: item.revision,
      storageLocation: item.storageLocation || "",
      manufacturer: item.manufacturer,
      category: item.category,
      customCategory: item.customCategory || "",
    });
  }

  function deleteMsds(id: string) {
    if (!canEditOwnSiteMsdsSafety) {
      alert("권한이 없습니다.");
      return;
    }
    if (!window.confirm("이 MSDS를 삭제할까요?")) return;

    setData((prev) => ({
      ...prev,
      msdsItems: prev.msdsItems.filter((m) => m.id !== id),
    }));
    setSelectedMsdsIds((prev) => prev.filter((itemId) => itemId !== id));
  }

  function toggleMsdsSelection(id: string) {
    setSelectedMsdsIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  }

  async function printSelectedMsdsQrA4() {
    const selectedItems = visibleMsds.filter((m) =>
      selectedMsdsIds.includes(m.id)
    );
    if (selectedItems.length === 0) {
      alert("출력할 MSDS를 선택하세요.");
      return;
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      alert("출력 캔버스를 생성할 수 없습니다.");
      return;
    }

    const pageWidth = 2480;
    const pageHeight = 3508;
    canvas.width = pageWidth;
    canvas.height = pageHeight;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageWidth, pageHeight);

    ctx.fillStyle = "#111827";
    ctx.font = "bold 64px Arial";
    ctx.fillText("MSDS QR 일괄 출력", 100, 100);

    ctx.font = "32px Arial";
    ctx.fillStyle = "#475569";
    ctx.fillText(`출력일: ${today}`, 100, 150);
    ctx.fillText(`선택 건수: ${selectedItems.length}건`, 100, 195);

    const cols = 3;
    const rows = 4;
    const topStart = 260;
    const leftMargin = 90;
    const rightMargin = 90;
    const bottomMargin = 90;
    const gapX = 40;
    const gapY = 40;

    const usableWidth = pageWidth - leftMargin - rightMargin;
    const usableHeight = pageHeight - topStart - bottomMargin;

    const cellWidth = (usableWidth - gapX * (cols - 1)) / cols;
    const cellHeight = (usableHeight - gapY * (rows - 1)) / rows;

    for (let i = 0; i < selectedItems.length && i < cols * rows; i++) {
      const item = selectedItems[i];
      const col = i % cols;
      const row = Math.floor(i / cols);

      const x = leftMargin + col * (cellWidth + gapX);
      const y = topStart + row * (cellHeight + gapY);

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, cellWidth, cellHeight);

      const qrPayload = item.pdfUrl || "";

      if (!qrPayload) {
        throw new Error("이 MSDS는 아직 서버 PDF URL(pdfUrl)이 없습니다.");
      }

      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        errorCorrectionLevel: "M",
        margin: 1,
        width: 420,
      });

      const qrImg = new Image();
      await new Promise<void>((resolve, reject) => {
        qrImg.onload = () => resolve();
        qrImg.onerror = () => reject(new Error("QR 이미지 로드 실패"));
        qrImg.src = qrDataUrl;
      });

      const qrSize = Math.min(cellWidth - 60, 320);
      const qrX = x + (cellWidth - qrSize) / 2;
      const qrY = y + 20;

      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

      const textX = x + 20;
      let textY = qrY + qrSize + 40;

      ctx.fillStyle = "#111827";
      ctx.font = "bold 28px Arial";
      ctx.fillText(item.material || "-", textX, textY);

      textY += 38;
      ctx.font = "24px Arial";
      ctx.fillStyle = "#334155";
      ctx.fillText(`보관장소: ${item.storageLocation || "-"}`, textX, textY);

      textY += 34;
      ctx.fillText(`개정일자: ${item.revision || "-"}`, textX, textY);
    }

    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `msds-qr-a4-${today}.png`;
    a.click();
  }

  async function saveSafetyInfo() {
    if (!currentSiteId) {
      alert("먼저 사업장 코드를 입력해 접속하세요.");
      return;
    }
    if (!canEditOwnSiteMsdsSafety) {
      alert("권한이 없습니다.");
      return;
    }
    if (!safetyInfoForm.title.trim() || !safetyInfoForm.description.trim()) {
      alert("제목과 설명을 입력하세요.");
      return;
    }

    let fileDataUrl: string | undefined;
    let fileName: string | undefined;
    let fileType: string | undefined;

    if (safetyInfoFile) {
      fileDataUrl = await readFileAsDataUrl(safetyInfoFile);
      fileName = safetyInfoFile.name;
      fileType = safetyInfoFile.type;
    }

    const newItem: SafetyInfoItem = {
      id: makeId("SAFE"),
      siteId: currentSiteId,
      title: safetyInfoForm.title.trim(),
      description: safetyInfoForm.description.trim(),
      fileName,
      fileType,
      fileDataUrl,
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.name || "관리자",
    };

    setData((prev) => ({
      ...prev,
      safetyInfoItems: [newItem, ...prev.safetyInfoItems],
    }));

    setSafetyInfoForm({ title: "", description: "" });
    setSafetyInfoFile(null);
    alert("안전정보를 저장했습니다.");
  }

  function deleteSafetyInfo(id: string) {
    if (!canEditOwnSiteMsdsSafety) {
      alert("권한이 없습니다.");
      return;
    }
    if (!window.confirm("이 안전정보를 삭제할까요?")) return;
    setData((prev) => ({
      ...prev,
      safetyInfoItems: prev.safetyInfoItems.filter((item) => item.id !== id),
    }));
  }

  function createSiteWithManager(params: {
    siteName: string;
    managerName: string;
    managerLoginId: string;
    managerLoginPw: string;
  }) {
    if (!isDeveloper) {
      alert("개발자만 사업장을 생성할 수 있습니다.");
      return;
    }

    const { siteName, managerName, managerLoginId, managerLoginPw } = params;

    if (
      !siteName.trim() ||
      !managerName.trim() ||
      !managerLoginId.trim() ||
      !managerLoginPw.trim()
    ) {
      alert("사업장 정보와 관리자 정보를 모두 입력하세요.");
      return;
    }

    if (data.users.some((u) => u.loginId === managerLoginId.trim())) {
      alert("이미 사용 중인 로그인 ID입니다.");
      return;
    }

    const newSiteId = makeId("SITE");
    const newSiteCode = makeSiteCode(siteName);

    const newSite: BusinessSite = {
      id: newSiteId,
      name: siteName.trim(),
      siteCode: newSiteCode,
      active: true,
      createdAt: new Date().toISOString(),
      backgroundImage: defaultSiteBackground,
    };

    const newManager: UserAccount = {
      id: makeId("USER"),
      siteId: newSiteId,
      role: "site_manager",
      name: managerName.trim(),
      phone: "",
      department: "안전관리",
      position: "관리자",
      loginId: managerLoginId.trim(),
      loginPw: managerLoginPw.trim(),
      active: true,
      approvalStatus: "approved",
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.name || "개발자",
    };

    setData((prev) => ({
      ...prev,
      sites: [...prev.sites, newSite],
      users: [...prev.users, newManager],
    }));

    alert(`사업장을 생성했습니다. 사업장 코드: ${newSiteCode}`);
  }

  function deleteSite(siteId: string) {
    if (!isDeveloper) {
      alert("개발자만 사업장을 삭제할 수 있습니다.");
      return;
    }
    if (!window.confirm("이 사업장을 삭제할까요?")) return;

    setData((prev) => ({
      ...prev,
      sites: prev.sites.filter((s) => s.id !== siteId),
      users: prev.users.filter((u) => u.siteId !== siteId),
      reports: prev.reports.filter((r) => r.siteId !== siteId),
      msdsItems: prev.msdsItems.filter((m) => m.siteId !== siteId),
      safetyInfoItems: prev.safetyInfoItems.filter((i) => i.siteId !== siteId),
    }));

    if (currentSiteId === siteId) {
      setCurrentSiteId(null);
      setScreen("home");
    }
  }

  function createSubManager(params: {
    name: string;
    loginId: string;
    loginPw: string;
  }) {
    if (userRole !== "site_manager" || !currentSiteId) {
      alert("사업장 관리자만 추가 관리자를 생성할 수 있습니다.");
      return;
    }

    if (
      !params.name.trim() ||
      !params.loginId.trim() ||
      !params.loginPw.trim()
    ) {
      alert("이름, 로그인 ID, 비밀번호를 입력하세요.");
      return;
    }

    if (data.users.some((u) => u.loginId === params.loginId.trim())) {
      alert("이미 사용 중인 로그인 ID입니다.");
      return;
    }

    const newUser: UserAccount = {
      id: makeId("USER"),
      siteId: currentSiteId,
      role: "site_sub_manager",
      name: params.name.trim(),
      phone: "",
      department: "",
      position: "추가관리자",
      loginId: params.loginId.trim(),
      loginPw: params.loginPw.trim(),
      active: true,
      approvalStatus: "approved",
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.name || "사업장관리자",
    };

    setData((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));

    alert("추가 관리자를 생성했습니다.");
  }

  function toggleUserActive(userId: string) {
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, active: !u.active } : u
      ),
    }));
  }

  function approveUser(userId: string) {
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, approvalStatus: "approved", active: true } : u
      ),
    }));
    alert("계정을 승인했습니다.");
  }

  function rejectUser(userId: string) {
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? { ...u, approvalStatus: "rejected", active: false }
          : u
      ),
    }));
    alert("계정을 반려했습니다.");
  }

  function checkDuplicateId() {
    const id = signupForm.loginId.trim();
    if (!id) {
      alert("중복검사할 ID를 입력하세요.");
      return;
    }
    const exists = data.users.some((u) => u.loginId === id);
    setIsIdChecked(true);
    setIsIdAvailable(!exists);
    alert(exists ? "이미 사용 중인 ID입니다." : "사용 가능한 ID입니다.");
  }

  function submitSignupRequest() {
    if (!currentSiteId) {
      alert("먼저 사업장 코드를 입력해 접속하세요.");
      return;
    }

    if (
      !signupForm.name.trim() ||
      !signupForm.phone.trim() ||
      !signupForm.department.trim() ||
      !signupForm.position.trim() ||
      !signupForm.loginId.trim() ||
      !signupForm.loginPw.trim() ||
      !signupForm.loginPwConfirm.trim()
    ) {
      alert("모든 항목을 입력하세요.");
      return;
    }

    if (!isIdChecked || !isIdAvailable) {
      alert("ID 중복검사를 완료하세요.");
      return;
    }

    if (signupForm.loginPw !== signupForm.loginPwConfirm) {
      alert("비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    if (data.users.some((u) => u.loginId === signupForm.loginId.trim())) {
      alert("이미 사용 중인 ID입니다.");
      return;
    }

    const newUser: UserAccount = {
      id: makeId("USER"),
      siteId: currentSiteId,
      role: "site_employee",
      name: signupForm.name.trim(),
      phone: signupForm.phone.trim(),
      department: signupForm.department.trim(),
      position: signupForm.position.trim(),
      loginId: signupForm.loginId.trim(),
      loginPw: signupForm.loginPw.trim(),
      active: false,
      approvalStatus: "pending",
      createdAt: new Date().toISOString(),
      createdBy: "self-signup",
    };

    setData((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));

    setSignupForm({
      name: "",
      phone: "",
      department: "",
      position: "",
      loginId: "",
      loginPw: "",
      loginPwConfirm: "",
    });
    setIsIdChecked(false);
    setIsIdAvailable(null);

    alert(
      "계정 생성 신청이 접수되었습니다. 사업장 관리자 승인 후 로그인할 수 있습니다."
    );
  }

  function updateHomeImage(url: string) {
    if (!isDeveloper) {
      alert("개발자만 메인 배경을 수정할 수 있습니다.");
      return;
    }
    if (!url.trim()) {
      alert("이미지 URL을 입력하세요.");
      return;
    }
    setData((prev) => ({ ...prev, homeImage: url.trim() }));
    alert("메인 배경을 저장했습니다.");
  }

  function updateSiteBackground(url: string) {
    if (!currentSiteId) {
      alert("사업장을 먼저 선택하세요.");
      return;
    }
    if (!canEditOwnSiteMsdsSafety) {
      alert("권한이 없습니다.");
      return;
    }
    if (!url.trim()) {
      alert("이미지 URL을 입력하세요.");
      return;
    }

    setData((prev) => ({
      ...prev,
      sites: prev.sites.map((s) =>
        s.id === currentSiteId ? { ...s, backgroundImage: url.trim() } : s
      ),
    }));
    alert("사업장 배경을 저장했습니다.");
  }

  const dashboardSummary = useMemo<DashboardSummary>(() => {
    const sourceReports =
      dashboardSiteFilter === "ALL"
        ? data.reports
        : data.reports.filter((r) => r.siteId === dashboardSiteFilter);

    function groupCount(items: string[]) {
      const map = new Map<string, number>();
      items.forEach((item) => {
        map.set(item || "-", (map.get(item || "-") || 0) + 1);
      });
      return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    }

    const byMonth = groupCount(sourceReports.map((r) => r.date.slice(0, 7)));
    const byLocation = groupCount(sourceReports.map((r) => r.location));
    const byCategory = groupCount(sourceReports.map((r) => r.category));
    const overdue = sourceReports.filter(
      (r) =>
        r.status !== "조치완료" &&
        !!r.dueDate &&
        r.dueDate < new Date().toISOString().slice(0, 10)
    ).length;
    const incomplete = sourceReports.filter(
      (r) => r.status !== "조치완료"
    ).length;

    const reportsForBySite =
      dashboardSiteFilter === "ALL" ? data.reports : sourceReports;

    const siteMap = new Map<string, number>();
    reportsForBySite.forEach((r) => {
      siteMap.set(r.siteId, (siteMap.get(r.siteId) || 0) + 1);
    });

    const bySite = Array.from(siteMap.entries()).map(([siteId, count]) => ({
      siteId,
      siteName: siteNameById(siteId),
      count,
    }));

    return {
      byMonth,
      byLocation,
      byCategory,
      bySite,
      overdue,
      incomplete,
      total: sourceReports.length,
    };
  }, [data.reports, dashboardSiteFilter]);

  const sitesPanel = (
    <SitesPanel
      data={data}
      isDeveloper={isDeveloper}
      createSiteWithManager={createSiteWithManager}
      deleteSite={deleteSite}
      openSiteAsDeveloper={openSiteAsDeveloper}
    />
  );

  let body: React.ReactNode = null;

  if (screen === "home") {
    body = (
      <Home
        data={data}
        siteCodeInput={siteCodeInput}
        setSiteCodeInput={setSiteCodeInput}
        openSiteByCode={openSiteByCode}
        setScreen={setScreen}
        adminRole={userRole}
        rememberSiteCode={rememberSiteCode}
        setRememberSiteCode={setRememberSiteCode}
      />
    );
  } else if (screen === "adminlogin") {
    body = (
      <AdminLogin
        loginId={loginId}
        setLoginId={setLoginId}
        loginPw={loginPw}
        setLoginPw={setLoginPw}
        adminLogin={adminLogin}
        setScreen={setScreen}
      />
    );
  } else if (screen === "siteauth") {
    body = (
      <>
        <SiteHero currentSite={currentSite} />
        <SiteAuthPage
          currentSite={currentSite}
          loginId={loginId}
          setLoginId={setLoginId}
          loginPw={loginPw}
          setLoginPw={setLoginPw}
          siteLogin={siteLogin}
          signupForm={signupForm}
          setSignupForm={setSignupForm}
          checkDuplicateId={checkDuplicateId}
          isIdChecked={isIdChecked}
          isIdAvailable={isIdAvailable}
          submitSignupRequest={submitSignupRequest}
          setScreen={setScreen}
        />
      </>
    );
  } else if (screen === "goodcatch" || screen === "nearmiss") {
    body = (
      <>
        <SiteHero currentSite={currentSite} />
        <ReportPage
          type={screen}
          currentSite={currentSite}
          form={reportForm}
          setForm={setReportForm}
          saveReport={saveReport}
          reports={visibleReports}
          canAccessReports={canAccessReports}
          canManageReports={canManageReports}
          updateReportField={updateReportField}
          setScreen={setScreen}
        />
      </>
    );
  } else if (screen === "msds") {
    body = (
      <>
        <SiteHero currentSite={currentSite} />
        <MsdsPage
          currentSite={currentSite}
          items={visibleMsds}
          canEdit={canEditOwnSiteMsdsSafety}
          msdsForm={msdsForm}
          setMsdsForm={setMsdsForm}
          msdsFile={msdsFile}
          setMsdsFile={setMsdsFile}
          saveMsds={saveMsds}
          editMsds={editMsds}
          deleteMsds={deleteMsds}
          openPdf={openPdf}
          msdsSearch={msdsSearch}
          setMsdsSearch={setMsdsSearch}
          msdsCategoryFilter={msdsCategoryFilter}
          setMsdsCategoryFilter={setMsdsCategoryFilter}
          selectedMsdsIds={selectedMsdsIds}
          toggleMsdsSelection={toggleMsdsSelection}
          printSelectedMsdsQrA4={printSelectedMsdsQrA4}
          setScreen={setScreen}
        />
      </>
    );
  } else if (screen === "safetyinfo") {
    body = (
      <>
        <SiteHero currentSite={currentSite} />
        <SafetyInfoPage
          currentSite={currentSite}
          items={visibleSafetyInfo}
          canEdit={canEditOwnSiteMsdsSafety}
          safetyInfoForm={safetyInfoForm}
          setSafetyInfoForm={setSafetyInfoForm}
          safetyInfoFile={safetyInfoFile}
          setSafetyInfoFile={setSafetyInfoFile}
          saveSafetyInfo={saveSafetyInfo}
          safetyInfoSearch={safetyInfoSearch}
          setSafetyInfoSearch={setSafetyInfoSearch}
          openPdf={openPdf}
          deleteSafetyInfo={deleteSafetyInfo}
          setScreen={setScreen}
        />
      </>
    );
  } else if (screen === "admin") {
    body = (
      <div
        style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 16 }}
      >
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>관리자 메뉴</h3>

          <button
            style={{
              ...buttonStyle,
              background: adminTab === "dashboard" ? "#dbeafe" : "#f8fafc",
            }}
            onClick={() => setAdminTab("dashboard")}
          >
            대시보드
          </button>
          <button
            style={{
              ...buttonStyle,
              background: adminTab === "reports" ? "#dbeafe" : "#f8fafc",
            }}
            onClick={() => setAdminTab("reports")}
          >
            신고 현황
          </button>
          <button
            style={{
              ...buttonStyle,
              background: adminTab === "msds" ? "#dbeafe" : "#f8fafc",
            }}
            onClick={() => setAdminTab("msds")}
          >
            MSDS
          </button>
          <button
            style={{
              ...buttonStyle,
              background: adminTab === "safetyinfo" ? "#dbeafe" : "#f8fafc",
            }}
            onClick={() => setAdminTab("safetyinfo")}
          >
            안전정보
          </button>
          <button
            style={{
              ...buttonStyle,
              background: adminTab === "sites" ? "#dbeafe" : "#f8fafc",
            }}
            onClick={() => setAdminTab("sites")}
          >
            사업장
          </button>
          <button
            style={{
              ...buttonStyle,
              background: adminTab === "accounts" ? "#dbeafe" : "#f8fafc",
            }}
            onClick={() => setAdminTab("accounts")}
          >
            계정
          </button>
          <button
            style={{
              ...buttonStyle,
              background: adminTab === "background" ? "#dbeafe" : "#f8fafc",
            }}
            onClick={() => setAdminTab("background")}
          >
            배경화면
          </button>
        </div>

        <div>
          {adminTab === "dashboard" && (
            <DashboardPanel
              summary={dashboardSummary}
              dashboardSiteFilter={dashboardSiteFilter}
              setDashboardSiteFilter={setDashboardSiteFilter}
              sites={data.sites}
            />
          )}

          {adminTab === "reports" && (
            <ReportsAdminPanel
              reports={
                userRole === "developer"
                  ? data.reports
                  : data.reports.filter((r) => r.siteId === currentSiteId)
              }
              siteNameById={siteNameById}
            />
          )}

          {adminTab === "msds" && (
            <MsdsPage
              currentSite={currentSite}
              items={
                userRole === "developer"
                  ? currentSiteId
                    ? data.msdsItems.filter((m) => m.siteId === currentSiteId)
                    : []
                  : visibleMsds
              }
              canEdit={canEditOwnSiteMsdsSafety}
              msdsForm={msdsForm}
              setMsdsForm={setMsdsForm}
              msdsFile={msdsFile}
              setMsdsFile={setMsdsFile}
              saveMsds={saveMsds}
              editMsds={editMsds}
              deleteMsds={deleteMsds}
              openPdf={openPdf}
              msdsSearch={msdsSearch}
              setMsdsSearch={setMsdsSearch}
              msdsCategoryFilter={msdsCategoryFilter}
              setMsdsCategoryFilter={setMsdsCategoryFilter}
              selectedMsdsIds={selectedMsdsIds}
              toggleMsdsSelection={toggleMsdsSelection}
              printSelectedMsdsQrA4={printSelectedMsdsQrA4}
              setScreen={setScreen}
            />
          )}

          {adminTab === "safetyinfo" && (
            <SafetyInfoPage
              currentSite={currentSite}
              items={
                userRole === "developer"
                  ? currentSiteId
                    ? data.safetyInfoItems.filter(
                        (i) => i.siteId === currentSiteId
                      )
                    : []
                  : visibleSafetyInfo
              }
              canEdit={canEditOwnSiteMsdsSafety}
              safetyInfoForm={safetyInfoForm}
              setSafetyInfoForm={setSafetyInfoForm}
              safetyInfoFile={safetyInfoFile}
              setSafetyInfoFile={setSafetyInfoFile}
              saveSafetyInfo={saveSafetyInfo}
              safetyInfoSearch={safetyInfoSearch}
              setSafetyInfoSearch={setSafetyInfoSearch}
              openPdf={openPdf}
              deleteSafetyInfo={deleteSafetyInfo}
              setScreen={setScreen}
            />
          )}

          {adminTab === "sites" && sitesPanel}

          {adminTab === "accounts" && (
            <AccountsPanel
              data={data}
              currentUser={currentUser}
              userRole={userRole}
              currentSiteId={currentSiteId}
              createSubManager={createSubManager}
              toggleUserActive={toggleUserActive}
              approveUser={approveUser}
              rejectUser={rejectUser}
              siteNameById={siteNameById}
            />
          )}

          {adminTab === "background" && (
            <BackgroundPanel
              userRole={userRole}
              currentSite={currentSite}
              data={data}
              updateHomeImage={updateHomeImage}
              updateSiteBackground={updateSiteBackground}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh" }}>
      <div style={pageStyle}>
        <HeaderBar
          currentSite={currentSite}
          screen={screen}
          setScreen={setScreen}
          userRole={userRole}
          currentUser={currentUser}
          logout={logout}
          clearCurrentSite={clearCurrentSite}
        />
        {body}
      </div>
    </div>
  );
}
