import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, FileText, Send, Briefcase, MapPin, DollarSign, Shield, Star } from 'lucide-react';
import Modal from './Modal';
import { useApp } from '../../context/AppContext';
import { useApi, api } from '../../hooks/useApi';
import { getCvDisplayInfo } from '../../utils/cvStorage';
import s from './ApplyModal.module.css';

const hasToken = () => !!localStorage.getItem('access_token');

export default function ApplyModal({ job, open, onClose, onApplied }) {
  const navigate = useNavigate();
  const { toast, refreshMsgUnread } = useApp();
  const [phase, setPhase] = useState(1);
  const [cover, setCover] = useState('');
  const [useCv, setUseCv] = useState(true);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);

  const cvInfo = getCvDisplayInfo();

  const { data: appsResp, reload: reloadApps } = useApi(
    () => (open && hasToken()) ? api.get('/api/applications/?page_size=200&scope=mine') : Promise.resolve(null),
    [open]
  );

  if (!job) return null;

  const apiJobIds = new Set((appsResp?.results ?? []).map(a => a.job));
  const alreadyApplied = hasToken() ? apiJobIds.has(job.id) : false;

  const handleSubmit = async () => {
    if (!agree) { toast("Shartlar bilan roziligingizni tasdiqlang", 'warning'); return; }
    if (!hasToken()) {
      toast("Ariza yuborish uchun avval tizimga kiring", 'warning');
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/applications/', {
        job: job.id,
        cover_letter: cover,
        cv_source: useCv && cvInfo.hasSaved ? 'saved' : 'profile',
        cv_filename: useCv && cvInfo.hasSaved ? cvInfo.filename : '',
      });
      await reloadApps();
      onApplied?.(job.id);
      try {
        const convData = await api.get('/api/messages/conversations/');
        const convList = Array.isArray(convData) ? convData : (convData?.results ?? []);
        refreshMsgUnread?.(convList);
      } catch { /* badge yangilanmasa ham ariza yuborilgan */ }
      toast(`${job.company} kompaniyasiga ariza yuborildi! ✅`, 'success');
      setPhase(2);
    } catch (err) {
      const msg = err?.job?.[0] || err?.cover_letter?.[0] || err?.non_field_errors?.[0] || err?.detail || "Ariza yuborishda xatolik.";
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPhase(1); setCover(''); setAgree(false); setLoading(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={phase === 1 ? 'Ariza topshirish' : undefined}
      width={540}
    >
      {phase === 1 ? (
        <div className={s.form}>
          <div className={s.jobCard}>
            <div className={s.jobLogo} style={{ background: job.color }}>
              <span style={{ color: job.logoText, fontSize: job.logo?.length > 3 ? 9 : 11, fontWeight: 800 }}>
                {job.logo}
              </span>
            </div>
            <div className={s.jobInfo}>
              <p className={s.jobTitle}>{job.title}</p>
              <p className={s.jobCompany}>{job.company}</p>
              <div className={s.jobMeta}>
                <span><Briefcase size={11} />{job.type}</span>
                <span><MapPin size={11} />{job.location}</span>
                <span><DollarSign size={11} />{job.salary} so'm</span>
              </div>
            </div>
            <div className={s.verBadge}><Shield size={12} color="#10B981" /></div>
          </div>

          {alreadyApplied ? (
            <div className={s.alreadyApplied}>
              <CheckCircle size={20} color="#10B981" />
              <p>Siz bu ish uchun allaqachon ariza topshirgansiz!</p>
            </div>
          ) : (
            <>
              <div className={s.section}>
                <p className={s.sectionTitle}><FileText size={14} /> CV tanlash</p>
                <label className={`${s.cvOption} ${useCv ? s.cvOptionActive : ''}`}>
                  <input type="radio" checked={useCv} onChange={() => setUseCv(true)} />
                  <div className={s.cvOptionContent}>
                    <span className={s.cvName}>{cvInfo.hasSaved ? cvInfo.filename : 'Saqlangan CV yo\'q'}</span>
                    <span className={s.cvDate}>
                      {cvInfo.updatedAt ? `Oxirgi yangilangan: ${cvInfo.updatedAt}` : 'CV yaratish bo\'limida saqlang'}
                    </span>
                  </div>
                  {useCv && <CheckCircle size={16} color="#E91E8C" />}
                </label>
                <label className={`${s.cvOption} ${!useCv ? s.cvOptionActive : ''}`}>
                  <input type="radio" checked={!useCv} onChange={() => setUseCv(false)} />
                  <div className={s.cvOptionContent}>
                    <span className={s.cvName}>Profil CV (avtomatik)</span>
                    <span className={s.cvDate}>Profilingiz asosida yaratiladi</span>
                  </div>
                  {!useCv && <CheckCircle size={16} color="#E91E8C" />}
                </label>
              </div>

              <div className={s.section}>
                <p className={s.sectionTitle}><Send size={14} /> Qo'shimcha xat (ixtiyoriy)</p>
                <textarea
                  className={s.textarea}
                  placeholder={`Hurmatli ${job.company} jamoasi,\n\nMen ${job.title} lavozimiga o'z nomzodimni taqdim etmoqchiman...`}
                  value={cover}
                  onChange={e => setCover(e.target.value)}
                  maxLength={500}
                  rows={5}
                />
                <p className={s.charCount}>{cover.length}/500 belgi</p>
              </div>

              <div className={s.tipBox}>
                <Star size={13} color="#F59E0B" />
                <p>Qo'shimcha xat bilan ariza topshirish muvaffaqiyat ehtimolini <strong>3x</strong> oshiradi!</p>
              </div>

              <label className={s.agreeRow}>
                <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
                <span>Ma'lumotlarimni ish beruvchiga yuborishga roziman</span>
              </label>

              <div className={s.actions}>
                <button className={s.cancelBtn} onClick={handleClose}>Bekor qilish</button>
                <button
                  className={s.submitBtn}
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? <span className={s.spinner} /> : <Send size={15} />}
                  {loading ? 'Yuborilmoqda...' : 'Ariza yuborish'}
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className={s.success}>
          <div className={s.successIcon}>
            <CheckCircle size={52} color="#10B981" />
          </div>
          <h2 className={s.successTitle}>Ariza muvaffaqiyatli yuborildi!</h2>
          <p className={s.successMsg}>
            <strong>{job.company}</strong> kompaniyasiga{' '}
            <strong>{job.title}</strong> lavozimi uchun arizangiz qabul qilindi.
            HR mutaxassisi tez orada siz bilan bog'lanadi.
          </p>
          <div className={s.successSteps}>
            <div className={s.step}><span className={s.stepNum}>1</span>Ariza ko'rib chiqiladi</div>
            <div className={s.stepArrow}>→</div>
            <div className={s.step}><span className={s.stepNum}>2</span>HR xabar beradi</div>
            <div className={s.stepArrow}>→</div>
            <div className={s.step}><span className={s.stepNum}>3</span>Suhbatga taklif</div>
          </div>
          <div className={s.successActions}>
            <button className={s.arizalarimBtn} onClick={() => { handleClose(); navigate('/applications'); }}>
              Arizalarimga o'tish
            </button>
            <button className={s.doneBtn} onClick={() => { handleClose(); navigate('/messages'); }}>
              Xabarlarga o'tish
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
