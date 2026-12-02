'use client';

import React, { useState, useEffect } from 'react';
import { supabase, getCardTheme } from './utils/db';
import QRCode from 'qrcode';
import {
  LayoutDashboard, FolderKanban, Coins, FileSignature, UserCheck,
  Award, Users, IdCard, ShieldCheck, LogOut, RefreshCw, Printer
} from 'lucide-react';

const LOGO_URL = 'https://lh3.googleusercontent.com/d/1hMOzWCM_S35kWjwbjjCc1t3VEHC__e8h';

export default function SmartEOfficeApp() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Workspace Data ทั้ง 9 โมดูล
  const [activeMod, setActiveMod] = useState('DASHBOARD');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [saraban, setSaraban] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('CYDOT_USER_ID');
    if (saved) fetchUserAndData(saved);
  }, []);

  useEffect(() => {
    if (currentUser) {
      QRCode.toDataURL(`CYDOT-VERIFY:${currentUser.user_code}:${currentUser.email}`, { width: 90 })
        .then(setQrDataUrl);
    }
  }, [currentUser]);

  async function fetchUserAndData(userId: string) {
    setLoading(true);
    const { data: u } = await supabase.from('users').select('*').eq('id', userId).single();
    if (u) {
      setCurrentUser(u);
      await loadAllModules();
    }
    setLoading(false);
  }

  async function loadAllModules() {
    const [uRes, pRes, eRes, sRes, aRes, lRes, cRes, logRes] = await Promise.all([
      supabase.from('users').select('*').order('created_at', { ascending: false }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('finance_expenses').select('*').order('created_at', { ascending: false }),
      supabase.from('saraban_docs').select('*').order('created_at', { ascending: false }),
      supabase.from('attendance_rounds').select('*').order('created_at', { ascending: false }),
      supabase.from('leave_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('certificates').select('*').order('created_at', { ascending: false }),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(300),
    ]);
    setUsers(uRes.data || []);
    setProjects(pRes.data || []);
    setExpenses(eRes.data || []);
    setSaraban(sRes.data || []);
    setAttendance(aRes.data || []);
    setLeaves(lRes.data || []);
    setCerts(cRes.data || []);
    setLogs(logRes.data || []);
  }

  async function writeAudit(action: string, mod: string, details: string) {
    if (!currentUser) return;
    await supabase.from('audit_logs').insert({
      user_email: currentUser.email,
      user_name: `${currentUser.first_name} ${currentUser.last_name}`,
      action_type: action,
      module_name: mod,
      details,
    });
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.trim().toLowerCase())
      .eq('password_hash', password)
      .single();

    if (error || !data) {
      setAuthError(`เข้าสู่ระบบไม่ได้: ${error?.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'}`);
      return;
    }
    localStorage.setItem('CYDOT_USER_ID', data.id);
    setCurrentUser(data);
    await loadAllModules();
  }

  function handleLogout() {
    localStorage.removeItem('CYDOT_USER_ID');
    setCurrentUser(null);
  }

  // ==================== LOGIN SCREEN ====================
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
        <div className="w-full max-w-md bg-white text-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
          <div className="bg-slate-900 text-white p-6 text-center border-b-4 border-amber-500">
            <img src={LOGO_URL} alt="Logo" className="w-20 h-20 mx-auto rounded-full bg-white p-1 mb-3 object-contain" />
            <span className="px-3 py-0.5 text-xs font-bold bg-amber-500/20 text-amber-300 rounded-full">SMART E-OFFICE</span>
            <h1 className="text-base font-bold mt-2 leading-snug text-white">
              ศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง
            </h1>
            <p className="text-xs text-slate-300 mt-1">CYDOT TRANG • Full Integrated System</p>
          </div>

          <div className="p-6 bg-white text-slate-900">
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-5 border border-slate-200">
              <button onClick={() => setAuthTab('login')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${authTab === 'login' ? 'bg-slate-900 text-amber-400 shadow' : 'text-slate-700 hover:text-slate-900'}`}>
                เข้าสู่ระบบ
              </button>
              <button onClick={() => setAuthTab('register')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition ${authTab === 'register' ? 'bg-slate-900 text-amber-400 shadow' : 'text-slate-700 hover:text-slate-900'}`}>
                สมัครเครือข่ายเยาวชน
              </button>
            </div>

            {authError && <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">{authError}</div>}

            {authTab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">อีเมลผู้ใช้งาน</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="trangcydot@gmail.com" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">รหัสผ่าน</label>
                  <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
                </div>
                <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold shadow-lg transition">
                  เข้าสู่ระบบ
                </button>
                <p className="text-xs text-center text-slate-500">บัญชีแอดมินเริ่มต้น: trangcydot@gmail.com / Cydot@2569</p>
              </form>
            ) : (
              <NetworkSignupForm onSuccess={() => { setAuthTab('login'); alert('สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ'); }} />
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN WORKSPACE ====================
  const theme = getCardTheme(currentUser.role, currentUser.department);
  const isVP = currentUser.role === 'รองประธานศูนย์ฯ คนที่ 1' || currentUser.role === 'รองประธานศูนย์ฯ คนที่ 2';

  const navItems = [
    { id: 'DASHBOARD', label: '1. ภาพรวม & ปฏิทินกลาง', icon: LayoutDashboard },
    { id: 'PROJECTS', label: '2. โครงการบูรณาการ 4 ฝ่าย', icon: FolderKanban },
    { id: 'FINANCE', label: '3. การเงิน งบฯ & พัสดุ', icon: Coins },
    { id: 'SARABAN', label: '4. สารบรรณ & ลงนาม PDF', icon: FileSignature },
    { id: 'ATTENDANCE', label: '5. เช็กชื่อ & เครือข่าย', icon: UserCheck },
    { id: 'CERT_PR', label: '6. เกียรติบัตร QR & สื่อ PR', icon: Award },
    { id: 'HR_EVAL', label: '7. บุคลากร ใบลา & ประเมิน', icon: Users },
    { id: 'PROFILE', label: '8. บัตร 3D ประวัติ & PDPA', icon: IdCard },
  ];
  if (currentUser.role === 'ประธานศูนย์ฯ' || currentUser.is_registrar) {
    navItems.push({ id: 'ADMIN_CONTROL', label: '9. ศูนย์ควบคุมแอดมิน', icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-100 text-slate-900">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-5 flex items-center gap-3 border-b border-slate-800">
          <img src={LOGO_URL} alt="Logo" className="w-11 h-11 rounded-full bg-white p-0.5 object-contain" />
          <div>
            <div className="font-extrabold text-amber-400">CYDOT TRANG</div>
            <div className="text-xs text-slate-300">Smart E-Office (9 Modules)</div>
          </div>
        </div>
        <div className="p-4 bg-slate-800/80 border-b border-slate-700 text-xs">
          <div className="font-bold text-sm text-white">{currentUser.prefix || ''}{currentUser.first_name} {currentUser.last_name}</div>
          <div className="text-amber-300 font-semibold mt-0.5">{currentUser.role} {currentUser.is_registrar ? '(นายทะเบียน)' : ''}</div>
          <div className="text-slate-300 mt-0.5">{currentUser.department}</div>
        </div>
        <nav className="flex-1 p-3 space-y-1 text-sm">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMod(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition ${
                  activeMod === item.id ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-800">
          <button onClick={handleLogout} className="w-full py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white text-sm font-bold flex items-center justify-center gap-2 transition">
            <LogOut className="w-4 h-4" /> ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-slate-100 text-slate-900">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-xs">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">{navItems.find(n => n.id === activeMod)?.label}</h2>
            <p className="text-xs text-slate-600">ศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง</p>
          </div>
          <button onClick={loadAllModules} className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 shadow-2xs">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> รีเฟรช
          </button>
        </header>

        <div className="p-6 space-y-6">
          {/* MODULE 1: DASHBOARD */}
          {activeMod === 'DASHBOARD' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-xs font-bold text-slate-600">บุคลากร & เครือข่าย</div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-1">{users.length} คน</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-xs font-bold text-slate-600">โครงการบูรณาการ 4 ฝ่าย</div>
                  <div className="text-3xl font-extrabold text-blue-900 mt-1">{projects.length} โครงการ</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-xs font-bold text-slate-600">รายการเบิกจ่ายงบฯ</div>
                  <div className="text-3xl font-extrabold text-emerald-700 mt-1">{expenses.length} รายการ</div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-xs font-bold text-slate-600">หนังสือสารบรรณ / ใบลา</div>
                  <div className="text-3xl font-extrabold text-amber-600 mt-1">{saraban.length} / {leaves.length}</div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
                <h3 className="font-extrabold text-slate-900 text-base">ปฏิทินแผนงานและโครงการล่าสุด</h3>
                <div className="divide-y divide-slate-200 text-sm">
                  {projects.slice(0, 5).map(p => (
                    <div key={p.id} className="py-3 flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <span className="font-bold text-slate-900">{p.title}</span>
                        <span className="ml-2 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 text-xs font-bold">{p.department}</span>
                      </div>
                      <div className="text-xs text-slate-600">กำหนดจัด: <b className="text-slate-900">{p.event_date || '-'}</b> | สถานะ: <b className="text-blue-900">{p.status}</b></div>
                    </div>
                  ))}
                  {projects.length === 0 && <div className="py-4 text-slate-500 text-sm">ยังไม่มีกำหนดการโครงการในระบบ</div>}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2: PROJECTS 4 DEPARTMENTS */}
          {activeMod === 'PROJECTS' && (
            <ProjectsModuleBox
              currentUser={currentUser}
              projects={projects}
              onRefresh={async () => {
                await writeAudit('PROJECT_ACTION', 'PROJECTS', 'อัปเดตข้อมูลโครงการบูรณาการ');
                loadAllModules();
              }}
            />
          )}

          {/* MODULE 3: FINANCE & INVENTORY */}
          {activeMod === 'FINANCE' && (
            <FinanceModuleBox
              currentUser={currentUser}
              expenses={expenses}
              onRefresh={async () => {
                await writeAudit('FINANCE_ACTION', 'FINANCE', 'อัปเดตข้อมูลการเงินและงบประมาณ');
                loadAllModules();
              }}
            />
          )}

          {/* MODULE 4: SARABAN & E-SIGNATURE PDF */}
          {activeMod === 'SARABAN' && (
            <SarabanModuleBox
              currentUser={currentUser}
              saraban={saraban}
              onRefresh={async () => {
                await writeAudit('SARABAN_ACTION', 'SARABAN', 'ออกเลข/อัปเดตหนังสือสารบรรณ');
                loadAllModules();
              }}
            />
          )}

          {/* MODULE 5: ATTENDANCE & NETWORK */}
          {activeMod === 'ATTENDANCE' && (
            <AttendanceModuleBox
              currentUser={currentUser}
              attendance={attendance}
              users={users}
              onRefresh={async () => {
                await writeAudit('ATTENDANCE_ACTION', 'ATTENDANCE', 'จัดการรอบเช็กชื่อกิจกรรม');
                loadAllModules();
              }}
            />
          )}

          {/* MODULE 6: CERTIFICATES PDF + QR */}
          {activeMod === 'CERT_PR' && (
            <CertGeneratorBox currentUser={currentUser} certs={certs} onCreated={loadAllModules} />
          )}

          {/* MODULE 7: LEAVE 3-STEP (NO VP) */}
          {activeMod === 'HR_EVAL' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
              <h3 className="font-extrabold text-slate-900 text-base">ระบบใบลาออนไลน์ 3 ขั้นตอน (ตัดสิทธิ์รองประธานศูนย์ฯ ออกตามระเบียบ)</h3>
              <LeaveSubmitBox currentUser={currentUser} onSubmitted={async () => { await writeAudit('SUBMIT_LEAVE', 'HR_EVAL', 'ยื่นใบลา'); loadAllModules(); }} />
              <div className="space-y-2">
                {leaves.map(l => {
                  const canStep1 = !isVP && currentUser.role === 'หัวหน้าสำนัก / หัวหน้ากลุ่มงาน' && currentUser.department === l.user_dept && l.step1_status === 'PENDING';
                  const canStep2 = !isVP && currentUser.is_registrar && (l.step1_status === 'APPROVED' || l.step1_status === 'SKIPPED') && l.step2_status === 'PENDING';
                  const canStep3 = !isVP && currentUser.role === 'ประธานศูนย์ฯ' && l.step2_status === 'APPROVED' && l.step3_status === 'PENDING';

                  return (
                    <div key={l.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs text-slate-800">
                      <div>
                        <div className="font-bold text-sm text-slate-900">{l.user_name} — {l.leave_type} ({l.total_days} วัน)</div>
                        <div className="text-slate-600 mt-0.5">ขั้น 1: <b className="text-slate-900">{l.step1_status}</b> | ขั้น 2 (นายทะเบียน): <b className="text-slate-900">{l.step2_status}</b> | ขั้น 3 (ประธานฯ): <b className="text-slate-900">{l.step3_status}</b></div>
                      </div>
                      <div className="flex gap-2">
                        {canStep1 && <button onClick={() => approveLeave(l.id, 1)} className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold">อนุมัติขั้น 1</button>}
                        {canStep2 && <button onClick={() => approveLeave(l.id, 2)} className="px-3 py-1.5 rounded-lg bg-blue-800 text-white font-bold">อนุมัติขั้น 2</button>}
                        {canStep3 && <button onClick={() => approveLeave(l.id, 3)} className="px-3 py-1.5 rounded-lg bg-slate-900 text-amber-400 font-bold">อนุมัติขั้น 3</button>}
                      </div>
                    </div>
                  );
                })}
                {leaves.length === 0 && <div className="p-4 text-center text-slate-500 text-sm">ยังไม่มีรายการใบลาในระบบ</div>}
              </div>
            </div>
          )}

          {/* MODULE 8: 3D DIGITAL ID CARD */}
          {activeMod === 'PROFILE' && (
            <div className="flex flex-col items-center space-y-4">
              <p className="text-xs font-semibold text-slate-600">คลิกที่บัตรประจำตัวเพื่อพลิกหน้า-หลัง</p>
              <div onClick={() => setCardFlipped(!cardFlipped)} className="w-80 h-[460px] cursor-pointer">
                {!cardFlipped ? (
                  <div className="w-full h-full rounded-3xl overflow-hidden bg-white text-slate-900 shadow-xl border border-slate-200 flex flex-col justify-between text-center">
                    <div style={{ backgroundColor: theme.hex }} className="p-5 text-white">
                      <img src={LOGO_URL} alt="Logo" className="w-14 h-14 mx-auto rounded-full bg-white p-0.5 mb-2 object-contain" />
                      <div className="text-xs font-extrabold text-amber-300">CYDOT TRANG</div>
                      <div className="text-[10px] text-white">ศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง</div>
                    </div>
                    <div className="p-4 bg-white">
                      <img src={currentUser.profile_img_url || LOGO_URL} alt="Avatar" className="w-28 h-28 mx-auto rounded-2xl object-cover border-4 border-slate-100 mb-3" />
                      <div className="text-lg font-extrabold text-slate-900">{currentUser.prefix || ''}{currentUser.first_name} {currentUser.last_name}</div>
                      <div className="text-xs font-bold text-slate-700">{currentUser.role}</div>
                      <div className="text-[11px] text-slate-500 mt-1">{currentUser.user_code}</div>
                    </div>
                    <div style={{ backgroundColor: theme.hex }} className="py-3 text-white text-xs font-extrabold">
                      {theme.shortLabel}
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full rounded-3xl bg-slate-900 text-white p-6 shadow-xl border-2 border-amber-500 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-amber-400 border-b border-slate-700 pb-2 mb-3">ข้อมูลฉุกเฉินและคำรับรอง</div>
                      <p className="text-xs text-slate-200">บัตรฉบับนี้แสดงว่าผู้ถือบัตรเป็นบุคลากรในสังกัด CYDOT TRANG</p>
                      <div className="mt-4 p-3 rounded-xl bg-slate-800 text-xs space-y-1.5 text-slate-100">
                        <div>กรุ๊ปเลือด: <b className="text-amber-300">{currentUser.blood_group || '-'}</b></div>
                        <div>เบอร์โทร: <b>{currentUser.phone || '-'}</b></div>
                        <div>ข้อมูลสุขภาพ: <b className="text-rose-300">{currentUser.medical_info || '-'}</b></div>
                      </div>
                    </div>
                    <div className="flex justify-center">
                      {qrDataUrl && <img src={qrDataUrl} alt="QR" className="bg-white p-1.5 rounded-xl" />}
                    </div>
                    <div className="text-[10px] text-center text-slate-300">หากพบบัตรกรุณาส่งคืน CYDOT TRANG (trangcydot@gmail.com)</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE 9: ADMIN CONTROL & AUDIT LOGS */}
          {activeMod === 'ADMIN_CONTROL' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
                <h3 className="font-extrabold text-slate-900 text-base">จัดการสิทธิ์และตำแหน่งบุคลากรในศูนย์ฯ ({users.length} คน)</h3>
                <div className="overflow-x-auto border border-slate-300 rounded-xl">
                  <table className="w-full text-xs text-left text-slate-800">
                    <thead className="bg-slate-900 text-white">
                      <tr>
                        <th className="p-3">รหัส</th>
                        <th className="p-3">ชื่อ-นามสกุล</th>
                        <th className="p-3">อีเมล</th>
                        <th className="p-3">ตำแหน่ง</th>
                        <th className="p-3">ฝ่าย/สำนัก</th>
                        <th className="p-3 text-center">นายทะเบียน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {users.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono text-slate-700">{u.user_code}</td>
                          <td className="p-2.5 font-bold text-slate-900">{u.first_name} {u.last_name}</td>
                          <td className="p-2.5 text-slate-700">{u.email}</td>
                          <td className="p-2.5">
                            <select
                              value={u.role}
                              onChange={async (e) => {
                                await supabase.from('users').update({ role: e.target.value }).eq('id', u.id);
                                await writeAudit('UPDATE_ROLE', 'ADMIN_CONTROL', `เปลี่ยนตำแหน่ง ${u.email} เป็น ${e.target.value}`);
                                loadAllModules();
                              }}
                              className="border border-slate-300 rounded-lg px-2 py-1.5 bg-white text-slate-900 font-medium"
                            >
                              <option>ประธานศูนย์ฯ</option>
                              <option>รองประธานศูนย์ฯ คนที่ 1</option>
                              <option>รองประธานศูนย์ฯ คนที่ 2</option>
                              <option>หัวหน้าสำนัก / หัวหน้ากลุ่มงาน</option>
                              <option>เจ้าหน้าที่ปฏิบัติการ</option>
                              <option>ที่ปรึกษา</option>
                              <option>สมาชิกเครือข่ายเยาวชน</option>
                            </select>
                          </td>
                          <td className="p-2.5 text-slate-700">{u.department}</td>
                          <td className="p-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={!!u.is_registrar}
                              onChange={async (e) => {
                                await supabase.from('users').update({ is_registrar: e.target.checked }).eq('id', u.id);
                                await writeAudit('UPDATE_REGISTRAR', 'ADMIN_CONTROL', `อัปเดตสิทธิ์นายทะเบียนของ ${u.email}`);
                                loadAllModules();
                              }}
                              className="w-4 h-4 accent-slate-900"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-slate-900 text-base">ประวัติการใช้งานระบบ (Audit Logs - 300 รายการล่าสุด)</h3>
                  <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5">
                    <Printer className="w-4 h-4" /> พิมพ์หน้านี้
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto border border-slate-300 rounded-xl">
                  <table className="w-full text-xs text-left text-slate-800">
                    <thead className="bg-slate-900 text-white">
                      <tr><th className="p-3">เวลา</th><th className="p-3">ผู้ใช้งาน</th><th className="p-3">โมดูล</th><th className="p-3">รายละเอียด</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {logs.map(lg => (
                        <tr key={lg.id} className="hover:bg-slate-50">
                          <td className="p-2.5 text-slate-600">{new Date(lg.created_at).toLocaleString('th-TH')}</td>
                          <td className="p-2.5 font-bold text-slate-900">{lg.user_name}</td>
                          <td className="p-2.5 font-semibold text-blue-900">{lg.module_name}</td>
                          <td className="p-2.5 text-slate-800">{lg.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );

  async function approveLeave(leaveId: string, step: number) {
    const updates: any = {};
    if (step === 1) { updates.step1_status = 'APPROVED'; updates.final_status = 'WAITING_STEP_2'; }
    if (step === 2) { updates.step2_status = 'APPROVED'; updates.final_status = 'WAITING_STEP_3'; }
    if (step === 3) { updates.step3_status = 'APPROVED'; updates.final_status = 'APPROVED'; }
    await supabase.from('leave_requests').update(updates).eq('id', leaveId);
    await writeAudit('APPROVE_LEAVE', 'HR_EVAL', `อนุมัติใบลาขั้นที่ ${step}`);
    loadAllModules();
  }
}

// ==================== SUB-MODULES ====================

function NetworkSignupForm({ onSuccess }: { onSuccess: () => void }) {
  const [fname, setFname] = useState('');
  const [lname, setLname] = useState('');
  const [school, setSchool] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from('users').insert({
      user_code: 'NET-' + Date.now(),
      email: email.trim().toLowerCase(),
      password_hash: pass,
      first_name: fname,
      last_name: lname,
      school_or_org: school,
      role: 'สมาชิกเครือข่ายเยาวชน',
      department: 'เครือข่ายภาคีเยาวชน',
    });
    onSuccess();
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <div className="grid grid-cols-2 gap-2">
        <input required placeholder="ชื่อ" value={fname} onChange={e => setFname(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
        <input required placeholder="นามสกุล" value={lname} onChange={e => setLname(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
      </div>
      <input required placeholder="สถานศึกษา / ชมรมในจังหวัดตรัง" value={school} onChange={e => setSchool(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
      <input type="email" required placeholder="อีเมล" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
      <input type="password" required placeholder="ตั้งรหัสผ่าน" value={pass} onChange={e => setPass(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
      <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-bold shadow">สมัครสมาชิกเครือข่าย</button>
    </form>
  );
}

function ProjectsModuleBox({ currentUser, projects, onRefresh }: { currentUser: any; projects: any[]; onRefresh: () => void }) {
  const [title, setTitle] = useState('');
  const [dept, setDept] = useState('สำนักอำนวยการและบริหาร');
  const [budget, setBudget] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleAddProject(e: React.FormEvent) {
    e.preventDefault();
    if (!title) return;
    setSaving(true);
    const { error } = await supabase.from('projects').insert({
      project_code: 'PRJ-' + Date.now(),
      title,
      department: dept,
      budget: Number(budget || 0),
      event_date: eventDate || null,
      progress: 0,
      status: 'กำลังดำเนินการ',
      created_by: `${currentUser.first_name} ${currentUser.last_name}`,
    });
    setSaving(false);
    if (error) {
      alert('บันทึกไม่สำเร็จ: ' + error.message);
      return;
    }
    setTitle('');
    setBudget('');
    setEventDate('');
    onRefresh();
  }

  async function updateProgress(id: string, progress: number) {
    const status = progress >= 100 ? 'เสร็จสิ้นโครงการ' : 'กำลังดำเนินการ';
    await supabase.from('projects').update({ progress, status }).eq('id', id);
    onRefresh();
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
      <h3 className="font-extrabold text-slate-900 text-base">เสนอโครงการและติดตามความก้าวหน้าบูรณาการ 4 ฝ่าย</h3>
      <form onSubmit={handleAddProject} className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
        <input required placeholder="ชื่อโครงการ / กิจกรรม" value={title} onChange={e => setTitle(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
        <select value={dept} onChange={e => setDept(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900">
          <option>สำนักอำนวยการและบริหาร</option>
          <option>ฝ่ายป้องกันและเฝ้าระวัง</option>
          <option>ฝ่ายพัฒนาศักยภาพและเครือข่าย</option>
          <option>ฝ่ายประชาสัมพันธ์และเทคโนโลยี</option>
        </select>
        <input type="number" min="0" placeholder="งบประมาณ (บาท)" value={budget} onChange={e => setBudget(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
        <input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
        <button type="submit" disabled={saving} className="py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold shadow-xs">
          {saving ? 'กำลังบันทึก...' : '+ เพิ่มโครงการ'}
        </button>
      </form>

      <div className="overflow-x-auto border border-slate-300 rounded-xl">
        <table className="w-full text-xs text-left text-slate-800">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="p-3">ชื่อโครงการ</th>
              <th className="p-3">ฝ่ายรับผิดชอบ</th>
              <th className="p-3">วันที่จัด</th>
              <th className="p-3 text-right">งบประมาณ</th>
              <th className="p-3 text-center">ความก้าวหน้า</th>
              <th className="p-3 text-center">อัปเดต</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {projects.map(p => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="p-3 font-bold text-slate-900">{p.title}</td>
                <td className="p-3 text-slate-700">{p.department}</td>
                <td className="p-3 text-slate-700">{p.event_date || '-'}</td>
                <td className="p-3 text-right font-bold text-slate-900">{Number(p.budget || 0).toLocaleString()} ฿</td>
                <td className="p-3 text-center">
                  <span className={`px-2.5 py-1 rounded-full font-bold ${p.progress >= 100 ? 'bg-emerald-100 text-emerald-900' : 'bg-blue-100 text-blue-900'}`}>
                    {p.progress || 0}% ({p.status})
                  </span>
                </td>
                <td className="p-3 text-center space-x-1">
                  <button onClick={() => updateProgress(p.id, 50)} className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold">50%</button>
                  <button onClick={() => updateProgress(p.id, 100)} className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-bold">100%</button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && <tr><td colSpan={6} className="p-4 text-center text-slate-500">ยังไม่มีโครงการในระบบ</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FinanceModuleBox({ currentUser, expenses, onRefresh }: { currentUser: any; expenses: any[]; onRefresh: () => void }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ค่าวัสดุอุปกรณ์โครงการ');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const canApprove =
    currentUser.role === 'ประธานศูนย์ฯ' ||
    currentUser.department === 'สำนักอำนวยการและบริหาร' ||
    currentUser.is_registrar;

  const totalApproved = expenses
    .filter(e => e.status === 'APPROVED')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !amount) return;
    setSaving(true);
    const { error } = await supabase.from('finance_expenses').insert({
      title,
      category,
      amount: Number(amount),
      department: currentUser.department,
      requested_by: `${currentUser.first_name} ${currentUser.last_name}`,
      status: 'PENDING',
    });
    setSaving(false);
    if (error) {
      alert('บันทึกไม่สำเร็จ: ' + error.message);
      return;
    }
    setTitle('');
    setAmount('');
    onRefresh();
  }

  async function handleStatus(id: string, status: 'APPROVED' | 'REJECTED') {
    await supabase.from('finance_expenses').update({ status }).eq('id', id);
    onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-600">รายการเบิกจ่ายทั้งหมด</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{expenses.length} รายการ</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-600">ยอดอนุมัติเบิกจ่ายแล้ว</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{totalApproved.toLocaleString()} บาท</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-600">รออนุมัติเบิกจ่าย</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">
            {expenses.filter(e => e.status === 'PENDING').length} รายการ
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <h3 className="font-extrabold text-slate-900 text-base">บันทึกขอเบิกจ่ายงบประมาณโครงการ</h3>
        <form onSubmit={handleAddExpense} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
          <input required placeholder="รายการขอเบิก (เช่น ค่าป้ายไวนิลอบรม)" value={title} onChange={e => setTitle(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <select value={category} onChange={e => setCategory(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900">
            <option>ค่าวัสดุอุปกรณ์โครงการ</option>
            <option>ค่าอาหารว่างและเครื่องดื่ม</option>
            <option>ค่าป้ายประชาสัมพันธ์ / สื่อ</option>
            <option>ค่าเดินทาง / ยานพาหนะ</option>
            <option>ค่าตอบแทนวิทยากร</option>
          </select>
          <input type="number" required min="1" step="0.01" placeholder="จำนวนเงิน (บาท)" value={amount} onChange={e => setAmount(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <button type="submit" disabled={saving} className="py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-xs">
            {saving ? 'กำลังบันทึก...' : '+ บันทึกขอเบิกงบ'}
          </button>
        </form>

        <div className="overflow-x-auto border border-slate-300 rounded-xl">
          <table className="w-full text-xs text-left text-slate-800">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-3">รายการเบิกจ่าย</th>
                <th className="p-3">หมวดงบ</th>
                <th className="p-3">ผู้ขอเบิก / ฝ่าย</th>
                <th className="p-3 text-right">จำนวนเงิน</th>
                <th className="p-3 text-center">สถานะ</th>
                {canApprove && <th className="p-3 text-center">จัดการ</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {expenses.map(ex => (
                <tr key={ex.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{ex.title}</td>
                  <td className="p-3 text-slate-700">{ex.category}</td>
                  <td className="p-3 text-slate-700">{ex.requested_by} ({ex.department})</td>
                  <td className="p-3 text-right font-bold text-slate-900">{Number(ex.amount || 0).toLocaleString()} ฿</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-1 rounded-full font-bold ${
                      ex.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-900' :
                      ex.status === 'REJECTED' ? 'bg-rose-100 text-rose-900' :
                      'bg-amber-100 text-amber-900'
                    }`}>
                      {ex.status === 'APPROVED' ? 'อนุมัติแล้ว' : ex.status === 'REJECTED' ? 'ไม่อนุมัติ' : 'รออนุมัติ'}
                    </span>
                  </td>
                  {canApprove && (
                    <td className="p-3 text-center space-x-1">
                      {ex.status === 'PENDING' && (
                        <>
                          <button onClick={() => handleStatus(ex.id, 'APPROVED')} className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">อนุมัติ</button>
                          <button onClick={() => handleStatus(ex.id, 'REJECTED')} className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold">ตีกลับ</button>
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {expenses.length === 0 && <tr><td colSpan={6} className="p-4 text-center text-slate-500">ยังไม่มีรายการเบิกจ่าย</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SarabanModuleBox({ currentUser, saraban, onRefresh }: { currentUser: any; saraban: any[]; onRefresh: () => void }) {
  const [docType, setDocType] = useState('หนังสือส่ง');
  const [docNumber, setDocNumber] = useState(`ศอ.ปส.ย.ตรัง ${String(saraban.length + 1).padStart(3, '0')}/2569`);
  const [title, setTitle] = useState('');
  const [recipient, setRecipient] = useState('');
  const [saving, setSaving] = useState(false);

  const canSign =
    currentUser.role === 'ประธานศูนย์ฯ' ||
    currentUser.role === 'รองประธานศูนย์ฯ คนที่ 1' ||
    currentUser.role === 'รองประธานศูนย์ฯ คนที่ 2' ||
    currentUser.is_registrar;

  async function handleAddDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !docNumber) return;
    setSaving(true);
    const { error } = await supabase.from('saraban_docs').insert({
      doc_type: docType,
      doc_number: docNumber,
      thai_doc_number: docNumber,
      title,
      recipient: recipient || '-',
      department: currentUser.department,
      created_by: `${currentUser.first_name} ${currentUser.last_name}`,
      status: 'รอลงนาม',
    });
    setSaving(false);
    if (error) {
      alert('บันทึกไม่สำเร็จ: ' + error.message);
      return;
    }
    setTitle('');
    setRecipient('');
    setDocNumber(`ศอ.ปส.ย.ตรัง ${String(saraban.length + 2).padStart(3, '0')}/2569`);
    onRefresh();
  }

  async function handleSignDoc(id: string) {
    await supabase.from('saraban_docs').update({ status: 'ลงนามแล้ว' }).eq('id', id);
    onRefresh();
  }

  function downloadCoverPdf(doc: any) {
    const printWin = window.open('', '_blank', 'width=850,height=950');
    if (!printWin) {
      alert('เบราว์เซอร์บล็อกหน้าต่าง Pop-up กรุณากดอนุญาต Pop-up ที่แถบด้านบนแล้วลองอีกครั้ง');
      return;
    }

    const isSigned = doc.status === 'ลงนามแล้ว';
    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8" />
        <title>หนังสือสารบรรณ - ${doc.doc_number}</title>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap" rel="stylesheet">
        <style>
          @page { size: A4; margin: 20mm; }
          body { font-family: 'Sarabun', sans-serif; color: #111; line-height: 1.7; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 24px; }
          .header img { width: 72px; height: 72px; object-fit: contain; margin-bottom: 6px; }
          .org { font-size: 18px; font-weight: bold; }
          .sub-org { font-size: 13px; color: #475569; }
          .meta { display: flex; justify-content: space-between; margin-bottom: 18px; font-size: 15px; }
          .row { margin-bottom: 12px; font-size: 15px; }
          .label { font-weight: bold; display: inline-block; width: 130px; }
          .box { border: 1px solid #cbd5e1; padding: 16px; border-radius: 8px; min-height: 220px; margin-top: 16px; }
          .sign-box { margin-top: 50px; text-align: right; padding-right: 30px; }
          .stamp { display: inline-block; border: 2px solid ${isSigned ? '#047857' : '#d97706'}; color: ${isSigned ? '#047857' : '#d97706'}; padding: 6px 14px; border-radius: 6px; font-weight: bold; font-size: 13px; margin-bottom: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <img src="${LOGO_URL}" alt="Logo" />
          <div class="org">ศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง</div>
          <div class="sub-org">CYDOT TRANG • ทะเบียนคุมเอกสารสารบรรณอิเล็กทรอนิกส์ (${doc.doc_type})</div>
        </div>
        <div class="meta">
          <div><b>ที่</b> ${doc.doc_number}</div>
          <div><b>วันที่ออกเอกสาร</b> ${new Date(doc.created_at || Date.now()).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </div>
        <div class="row"><span class="label">เรื่อง</span> ${doc.title}</div>
        <div class="row"><span class="label">เรียน / หน่วยงาน</span> ${doc.recipient || '-'}</div>
        <div class="row"><span class="label">เจ้าของเรื่อง</span> ${doc.department || '-'} (ผู้จัดทำ: ${doc.created_by || '-'})</div>
        <div class="box">
          <b>รายละเอียด / ใบปะหน้าหนังสือราชการ:</b><br/>
          เอกสารฉบับนี้ได้ลงทะเบียนเข้าสู่ระบบ Smart E-Office ของศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง เรียบร้อยแล้ว
        </div>
        <div class="sign-box">
          <div class="stamp">${isSigned ? '✓ ลงนามอนุมัติแล้ว (E-SIGNED)' : '⏳ รอเสนอลงนาม'}</div><br/>
          ลงชื่อ......................................................ผู้มีอำนาจลงนาม<br/>
          (ประธานศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง)
        </div>
        <script>
          window.onload = function() { setTimeout(function() { window.print(); }, 400); };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <h3 className="font-extrabold text-slate-900 text-base">ลงทะเบียนคุมเลขหนังสือสารบรรณ & เสนอลงนาม</h3>
        <form onSubmit={handleAddDoc} className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
          <select value={docType} onChange={e => setDocType(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900">
            <option>หนังสือส่ง</option>
            <option>หนังสือรับ</option>
            <option>บันทึกข้อความ</option>
            <option>คำสั่ง / ประกาศ</option>
          </select>
          <input required placeholder="เลขที่หนังสือ" value={docNumber} onChange={e => setDocNumber(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <input required placeholder="เรื่องหนังสือราชการ" value={title} onChange={e => setTitle(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <input placeholder="เรียน / หน่วยงานปลายทาง" value={recipient} onChange={e => setRecipient(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <button type="submit" disabled={saving} className="py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold shadow-xs">
            {saving ? 'กำลังออกเลข...' : '+ ออกเลขหนังสือ'}
          </button>
        </form>

        <div className="overflow-x-auto border border-slate-300 rounded-xl">
          <table className="w-full text-xs text-left text-slate-800">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-3">ประเภท</th>
                <th className="p-3">เลขที่หนังสือ</th>
                <th className="p-3">เรื่อง</th>
                <th className="p-3">เรียน / หน่วยงาน</th>
                <th className="p-3 text-center">สถานะ</th>
                <th className="p-3 text-center">ลงนาม / PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {saraban.map(doc => (
                <tr key={doc.id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold text-slate-800">{doc.doc_type}</td>
                  <td className="p-3 font-bold text-blue-900">{doc.doc_number}</td>
                  <td className="p-3 font-bold text-slate-900">{doc.title}</td>
                  <td className="p-3 text-slate-700">{doc.recipient}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-1 rounded-full font-bold ${
                      doc.status === 'ลงนามแล้ว' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="p-3 text-center space-x-1">
                    {canSign && doc.status === 'รอลงนาม' && (
                      <button onClick={() => handleSignDoc(doc.id)} className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">ลงนาม</button>
                    )}
                    <button onClick={() => downloadCoverPdf(doc)} className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold">ใบปะหน้า PDF</button>
                  </td>
                </tr>
              ))}
              {saraban.length === 0 && <tr><td colSpan={6} className="p-4 text-center text-slate-500">ยังไม่มีรายการหนังสือสารบรรณ</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AttendanceModuleBox({ currentUser, attendance, users, onRefresh }: { currentUser: any; attendance: any[]; users: any[]; onRefresh: () => void }) {
  const [actName, setActName] = useState('');
  const [actDate, setActDate] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleCreateRound(e: React.FormEvent) {
    e.preventDefault();
    if (!actName) return;
    setSaving(true);
    const code = 'CHK-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const { error } = await supabase.from('attendance_rounds').insert({
      round_title: actName,
      activity_name: actName,
      activity_date: actDate || new Date().toISOString().slice(0, 10),
      location: location || 'จังหวัดตรัง',
      check_in_code: code,
      attendee_count: 1,
      status: 'เปิดเช็กชื่อ',
      created_by: `${currentUser.first_name} ${currentUser.last_name}`,
    });
    setSaving(false);
    if (error) {
      alert('บันทึกไม่สำเร็จ: ' + error.message);
      return;
    }
    setActName('');
    setLocation('');
    onRefresh();
  }

  async function handleCheckIn(id: string, currentCount: number) {
    await supabase.from('attendance_rounds').update({ attendee_count: (currentCount || 0) + 1 }).eq('id', id);
    onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <h3 className="font-extrabold text-slate-900 text-base">เปิดรอบลงทะเบียนเช็กชื่อประชุม / กิจกรรมเครือข่าย</h3>
        <form onSubmit={handleCreateRound} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
          <input required placeholder="ชื่อการประชุม / กิจกรรม" value={actName} onChange={e => setActName(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <input type="date" value={actDate} onChange={e => setActDate(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <input placeholder="สถานที่จัดกิจกรรม" value={location} onChange={e => setLocation(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
          <button type="submit" disabled={saving} className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold shadow-xs">
            {saving ? 'กำลังเปิดรอบ...' : '+ เปิดรอบเช็กชื่อ'}
          </button>
        </form>

        <div className="overflow-x-auto border border-slate-300 rounded-xl">
          <table className="w-full text-xs text-left text-slate-800">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-3">กิจกรรม / การประชุม</th>
                <th className="p-3">วันที่</th>
                <th className="p-3">สถานที่</th>
                <th className="p-3">รหัสเช็กชื่อ</th>
                <th className="p-3 text-center">ผู้เข้าร่วม</th>
                <th className="p-3 text-center">ลงชื่อ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {attendance.map(a => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{a.activity_name || a.round_title}</td>
                  <td className="p-3 text-slate-700">{a.activity_date}</td>
                  <td className="p-3 text-slate-700">{a.location}</td>
                  <td className="p-3 font-mono font-bold text-blue-900">{a.check_in_code}</td>
                  <td className="p-3 text-center font-extrabold text-emerald-700">{a.attendee_count || 0} คน</td>
                  <td className="p-3 text-center">
                    <button onClick={() => handleCheckIn(a.id, a.attendee_count)} className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold">
                      เช็กชื่อเข้าร่วม
                    </button>
                  </td>
                </tr>
              ))}
              {attendance.length === 0 && <tr><td colSpan={6} className="p-4 text-center text-slate-500">ยังไม่มีรอบเช็กชื่อในระบบ</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <h3 className="font-extrabold text-slate-900 text-base">ทำเนียบเครือข่ายเยาวชนและบุคลากร ({users.length} คน)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          {users.map(u => (
            <div key={u.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-sm text-slate-900">{u.first_name} {u.last_name}</div>
              <div className="text-blue-900 font-semibold mt-0.5">{u.role}</div>
              <div className="text-slate-600 mt-0.5">{u.school_or_org || u.department}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LeaveSubmitBox({ currentUser, onSubmitted }: { currentUser: any; onSubmitted: () => void }) {
  const [type, setType] = useState('ลากิจ');
  const [days, setDays] = useState(1);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [reason, setReason] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const skipRoles = ['หัวหน้าสำนัก / หัวหน้ากลุ่มงาน', 'รองประธานศูนย์ฯ คนที่ 1', 'รองประธานศูนย์ฯ คนที่ 2', 'ที่ปรึกษา', 'ที่ปรึกษาประธานฯ', 'ประธานศูนย์ฯ'];
    const skip = skipRoles.includes(currentUser.role);

    await supabase.from('leave_requests').insert({
      user_id: currentUser.id,
      user_name: `${currentUser.first_name} ${currentUser.last_name}`,
      user_role: currentUser.role,
      user_dept: currentUser.department,
      leave_type: type,
      start_date: start,
      end_date: end,
      total_days: days,
      reason,
      step1_status: skip ? 'SKIPPED' : 'PENDING',
      final_status: skip ? 'WAITING_STEP_2' : 'WAITING_STEP_1',
    });
    onSubmitted();
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
      <select value={type} onChange={e => setType(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900">
        <option>ลากิจ</option><option>ลาป่วย</option><option>ลาสอบ</option>
      </select>
      <input type="date" required value={start} onChange={e => setStart(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
      <input type="date" required value={end} onChange={e => setEnd(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
      <input required placeholder="เหตุผลการลา" value={reason} onChange={e => setReason(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900" />
      <button type="submit" className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold shadow-xs">ยื่นใบลา</button>
    </form>
  );
}

function CertGeneratorBox({ currentUser, certs, onCreated }: { currentUser: any; certs: any[]; onCreated: () => void }) {
  const [eventName, setEventName] = useState('');
  const [namesText, setNamesText] = useState('');

  async function generateBatch() {
    const names = namesText.split('\n').map(s => s.trim()).filter(Boolean);
    if (!eventName || names.length === 0) return;
    const rows = names.map(name => ({
      recipient_name: name,
      event_name: eventName,
      issue_date: new Date().toISOString().slice(0, 10),
      verify_code: 'CYDOT-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      created_by: `${currentUser.first_name} ${currentUser.last_name}`,
    }));
    await supabase.from('certificates').insert(rows);
    setNamesText('');
    onCreated();
  }

  async function downloadPdf(cert: any) {
    const qrImg = await QRCode.toDataURL(`https://cydot-trang.verify/${cert.verify_code}`, { width: 100 });
    const printWin = window.open('', '_blank', 'width=1050,height=780');
    if (!printWin) {
      alert('เบราว์เซอร์บล็อกหน้าต่าง Pop-up กรุณากดอนุญาต Pop-up ที่แถบด้านบนแล้วลองอีกครั้ง');
      return;
    }

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8" />
        <title>เกียรติบัตร - ${cert.recipient_name}</title>
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap" rel="stylesheet">
        <style>
          @page { size: A4 landscape; margin: 0; }
          body { font-family: 'Sarabun', sans-serif; margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; height: 100vh; background: #fff; }
          .cert-border { width: 277mm; height: 190mm; border: 8px double #0f172a; outline: 3px solid #d97706; outline-offset: -14px; box-sizing: border-box; padding: 36px 50px; text-align: center; position: relative; display: flex; flex-direction: column; justify-content: space-between; }
          .logo { width: 82px; height: 82px; object-fit: contain; margin: 0 auto; }
          .org { font-size: 20px; font-weight: bold; color: #0f172a; margin-top: 8px; }
          .title { font-size: 16px; color: #b45309; font-weight: bold; margin-top: 4px; }
          .name { font-size: 34px; font-weight: bold; color: #1e3a8a; margin: 14px 0; border-bottom: 1px dashed #94a3b8; display: inline-block; padding: 0 30px 4px; }
          .event { font-size: 18px; color: #1e293b; max-width: 780px; margin: 0 auto; line-height: 1.6; }
          .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; }
          .qr-box { text-align: left; font-size: 11px; color: #475569; }
          .sign-box { text-align: center; font-size: 15px; padding-right: 40px; }
        </style>
      </head>
      <body>
        <div class="cert-border">
          <div>
            <img src="${LOGO_URL}" class="logo" alt="Logo" />
            <div class="org">ศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง</div>
            <div class="title">ขอมอบเกียรติบัตรฉบับนี้ให้ไว้เพื่อแสดงว่า</div>
          </div>
          <div>
            <div class="name">${cert.recipient_name}</div>
            <div class="event">ได้เข้าร่วมและปฏิบัติหน้าที่ในโครงการ / กิจกรรม <b>"${cert.event_name}"</b><br/>ขออำนวยพรให้ประสบความสุข ความเจริญ และเป็นกำลังสำคัญในการป้องกันปัญหายาเสพติดสืบไป</div>
          </div>
          <div class="footer">
            <div class="qr-box">
              <img src="${qrImg}" width="76" height="76" /><br/>
              รหัสตรวจสอบ: <b>${cert.verify_code}</b><br/>
              ออกให้ ณ วันที่ ${new Date(cert.issue_date || Date.now()).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div class="sign-box">
              ลงชื่อ......................................................<br/>
              (ประธานศูนย์อำนวยการประสานงานป้องกันและแก้ไขปัญหายาเสพติดภาคเยาวชน จังหวัดตรัง)
            </div>
          </div>
        </div>
        <script>
          window.onload = function() { setTimeout(function() { window.print(); }, 400); };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
      <h3 className="font-extrabold text-purple-900 text-base">สร้างเกียรติบัตร PDF + รหัสตรวจสอบ (รายบุคคล / รายกลุ่ม)</h3>
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
        <input placeholder="ชื่อกิจกรรม/โครงการ" value={eventName} onChange={e => setEventName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm" />
        <textarea rows={3} placeholder="รายชื่อผู้รับ (บรรทัดละ 1 ชื่อ)" value={namesText} onChange={e => setNamesText(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm" />
        <button onClick={generateBatch} className="px-5 py-2.5 rounded-xl bg-purple-900 hover:bg-purple-950 text-white text-sm font-bold shadow-xs">ออกเกียรติบัตรทั้งกลุ่ม</button>
      </div>
      <div className="space-y-2">
        {certs.map(c => (
          <div key={c.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs text-slate-800">
            <div><b className="text-slate-900 text-sm">{c.recipient_name}</b> — {c.event_name} <span className="font-mono text-purple-900 font-bold">({c.verify_code})</span></div>
            <button onClick={() => downloadPdf(c)} className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold">ดาวน์โหลด PDF</button>
          </div>
        ))}
        {certs.length === 0 && <div className="p-4 text-center text-slate-500 text-sm">ยังไม่มีรายการเกียรติบัตรในระบบ</div>}
      </div>
    </div>
  );
}