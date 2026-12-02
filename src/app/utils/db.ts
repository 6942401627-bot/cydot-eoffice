import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const DEPT_THEMES: Record<string, { hex: string; shortLabel: string }> = {
  'สำนักบริหารงบประมาณ การเงิน พัสดุ และทะเบียน': { hex: '#065f46', shortLabel: 'สำนักบริหารงบประมาณฯ' },
  'สำนักเลขานุการประธาน': { hex: '#1e3a8a', shortLabel: 'สำนักเลขานุการประธาน' },
  'สำนักประชาสัมพันธ์': { hex: '#581c87', shortLabel: 'สำนักประชาสัมพันธ์' },
  'กลุ่มบริหารงานกิจกรรม พื้นที่สร้างสรรค์ และนวัตกรรม': { hex: '#9a3412', shortLabel: 'กลุ่มบริหารงานกิจกรรมฯ' },
  'เครือข่ายภาคีเยาวชน': { hex: '#1e40af', shortLabel: 'เครือข่ายภาคีเยาวชน' },
  'ALL': { hex: '#0f172a', shortLabel: 'ประธานศูนย์ฯ (CYDOT TRANG)' }
};

export function getCardTheme(role: string, department: string) {
  if (role === 'ประธานศูนย์ฯ') return { hex: '#0f172a', shortLabel: 'ประธานศูนย์ฯ' };
  return DEPT_THEMES[department] || { hex: '#1e3a8a', shortLabel: department || 'บุคลากรศูนย์ฯ' };
}