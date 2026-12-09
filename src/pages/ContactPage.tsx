import GoogleIcon from '../components/GoogleIcon/GoogleIcon'
import CounsellingIntakeForm from '../components/CounsellingIntakeForm/CounsellingIntakeForm'
import s from './PageLayout.module.css'
import cp from './CounsellingPage.module.css'

export default function ContactPage() {
  return (
    <main className={cp.page}>
      <div className={cp.hero}>
        <div className={cp.heroInner}>
          <span className={cp.badge}>Direct Outreach &amp; Confidential Support</span>
          <h1 className={cp.title}>Contact Shakti Sabha</h1>
          <p className={cp.hindiSubtitle}>Safe, Discreet &amp; Responsive Communication · Pan-India Support</p>
          <p className={cp.desc}>
            Reach out for confidential counselling, institutional workshops, media inquiries, or community collaboration.
            All submissions are handled privately by our coordinator team.
          </p>
        </div>
      </div>

      <div className={s.section} style={{ background: '#FFFFFF', paddingTop: 'clamp(1rem, 2.5vw, 2rem)' }}>
        <div id="contact-form" className={cp.bookingBox}>
          <div className={cp.bookingGrid}>
            <div>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.15em', color: '#bd1834', fontWeight: 700, textTransform: 'uppercase' }}>
                Safe &amp; Confidential
              </span>
              <h2 style={{ fontFamily: "var(--serif, 'Playfair Display', Georgia, serif)", fontSize: '1.8rem', color: '#111827', margin: '0.5rem 0 1rem' }}>
                Get in Touch With Our Team
              </h2>
              <p style={{ fontSize: '0.92rem', color: '#4B5563', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                Whether you are seeking confidential support, requesting a Mission Mardini camp at your school or college, or reaching out for collaboration — our coordinators will respond within 24 hours.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.88rem', color: '#374151' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <GoogleIcon name="lock" size={18} style={{ color: '#059669', marginRight: '8px' }} />
                  <div><strong>100% Confidential:</strong> Strict privacy for every inquiry and alias.</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <GoogleIcon name="mail" size={18} style={{ color: '#059669', marginRight: '8px' }} />
                  <div><strong>Direct Email:</strong> contact@shaktisabha.com</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <GoogleIcon name="schedule" size={18} style={{ color: '#059669', marginRight: '8px' }} />
                  <div><strong>Response Time:</strong> Discreet callback or email within 24 hours.</div>
                </div>
              </div>
            </div>

            <div>
              <CounsellingIntakeForm variant="contact" />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
