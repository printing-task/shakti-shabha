import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { sendCounsellingNotificationEmail } from '../../lib/emailService'
import GoogleIcon from '../GoogleIcon/GoogleIcon'

export interface CounsellingIntakeFormProps {
  variant?: 'counselling' | 'contact'
}

const DEFAULT_CONCERN = {
  counselling: 'Anxiety, Stress & Overthinking',
  contact: 'General Inquiry & Support',
}

const CONCERN_OPTIONS = {
  counselling: [
    'Anxiety, Stress & Overthinking',
    'Depression & Loss of Motivation',
    'Trauma, Domestic Coercion & Recovery',
    'Self-Worth, Boundaries & Career Guidance',
    'Other / Just Need Someone to Talk To',
  ],
  contact: [
    'General Inquiry & Support',
    'Confidential Counselling & Mental Health',
    'Institutional Workshop / School Camp Request',
    'Collaboration, Volunteering & Media',
    'Anxiety, Stress & Overthinking',
    'Trauma, Domestic Coercion & Recovery',
    'Other / Just Need Someone to Talk To',
  ],
}

export default function CounsellingIntakeForm({ variant = 'counselling' }: CounsellingIntakeFormProps) {
  const isContact = variant === 'contact'
  const initialConcern = DEFAULT_CONCERN[variant]

  const [formDone, setFormDone] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    concern: initialConcern,
    email: '',
    phone: '',
    country: 'India',
    state: '',
    city: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)

  if (formDone) {
    return (
      <div style={{ padding: '2.5rem', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '12px', textAlign: 'center' }}>
        <GoogleIcon name="verified" size={44} style={{ color: '#059669', marginBottom: '0.5rem' }} />
        <h3 style={{ fontFamily: "var(--serif, 'Playfair Display', Georgia, serif)", color: '#065F46', marginBottom: '0.5rem' }}>
          {isContact ? 'Message Received' : 'Intake Request Received'}
        </h3>
        <p style={{ fontSize: '0.88rem', color: '#047857' }}>
          {isContact
            ? 'Thank you for reaching out to Shakti Sabha. Our team will respond discreetly via your preferred contact mode within 24 hours.'
            : 'A counselor coordinator will reach out to you discreetly via your preferred contact mode within 24 hours.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setFormDone(false)
            setFormData({
              name: '',
              concern: initialConcern,
              email: '',
              phone: '',
              country: 'India',
              state: '',
              city: '',
              message: '',
            })
          }}
          style={{ marginTop: '1.25rem', padding: '0.45rem 1.25rem', background: '#059669', color: '#FFFFFF', border: 'none', borderRadius: '9999px', fontSize: '0.8rem', cursor: 'pointer' }}
        >
          Submit Another
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={async e => {
        e.preventDefault()
        if (!formData.name.trim()) {
          alert('Validation Alert: Please enter your Name or Preferred Alias.')
          return
        }
        if (!formData.email.trim() || !formData.email.includes('@')) {
          alert('Validation Alert: Please enter a valid Email Address.')
          return
        }
        const cleanPhone = formData.phone.replace(/[^0-9]/g, '')
        if (cleanPhone.length < 10) {
          alert('Validation Error: Please enter a valid 10-digit mobile number (e.g. 9876543210). Letters and special characters are not allowed.')
          return
        }
        if (!formData.city.trim()) {
          alert('Validation Alert: Please enter your Location (City, District & State).')
          return
        }
        setSubmitting(true)
        try {
          const originTag = `[Origin: ${formData.city.trim() || 'N/A'}, ${formData.state.trim() || 'N/A'}, ${formData.country || 'India'}]`
          const sourceTag = isContact ? '[Source: Contact Us]' : ''
          const finalMsg = `${sourceTag} ${originTag} ${formData.message ? `Notes: ${formData.message}` : ''}`.trim()

          const reqPayload = {
            name: formData.name,
            concern: formData.concern,
            email: formData.email,
            phone: formData.phone,
            city: formData.city,
            state: formData.state,
            country: formData.country,
            message: finalMsg,
            status: 'pending',
          }

          await supabase.from('counselling_requests').insert([reqPayload])

          try {
            await sendCounsellingNotificationEmail({
              applicant_name: reqPayload.name,
              applicant_email: reqPayload.email,
              applicant_phone: reqPayload.phone,
              concern: reqPayload.concern,
              city: reqPayload.city,
              state: reqPayload.state,
              country: reqPayload.country,
              message: reqPayload.message,
            })
          } catch (emailErr) {
            console.warn('[EmailJS] Counselling notification error:', emailErr)
          }

          try {
            const localKey = 'shakti_counselling_requests'
            const existing = JSON.parse(localStorage.getItem(localKey) || '[]')
            localStorage.setItem(localKey, JSON.stringify([{ id: 'local_' + Date.now(), ...reqPayload, created_at: new Date().toISOString() }, ...existing]))
          } catch {
            // ignore local backup error
          }
        } catch (err) {
          console.warn('Counselling submission error:', err)
        } finally {
          setSubmitting(false)
          setFormDone(true)
        }
      }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}
    >
      <div>
        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
          Name or Preferred Alias *
        </label>
        <input
          required
          type="text"
          placeholder="e.g. Meera (Alias ok)"
          value={formData.name}
          onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
          style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.9rem' }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
          {isContact ? 'Topic / Area of Support' : 'Area of Support'}
        </label>
        <select
          value={formData.concern}
          onChange={e => setFormData(prev => ({ ...prev, concern: e.target.value }))}
          style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.9rem', background: '#FFFFFF' }}
        >
          {CONCERN_OPTIONS[variant].map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
            Email Address *
          </label>
          <input
            required
            type="email"
            placeholder="you@email.com"
            value={formData.email}
            onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
            style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.9rem' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
            Phone / WhatsApp (10 Digits) *
          </label>
          <input
            required
            type="tel"
            placeholder="10-digit mobile number"
            pattern="^[0-9+\s-]{10,15}$"
            title="Please enter a valid 10-digit mobile number"
            value={formData.phone}
            onChange={e => {
              const val = e.target.value.replace(/[^0-9+\s-]/g, '')
              setFormData(prev => ({ ...prev, phone: val }))
            }}
            style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.9rem' }}
          />
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
          Location (City, District &amp; State) *
        </label>
        <input
          required
          type="text"
          placeholder="e.g. Pune, Maharashtra (or your current town/district)"
          value={formData.city}
          onChange={e => setFormData(prev => ({ ...prev, city: e.target.value }))}
          style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.9rem', marginBottom: '0.25rem' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
            Country
          </label>
          <select
            value={formData.country}
            onChange={e => setFormData(prev => ({ ...prev, country: e.target.value }))}
            style={{ width: '100%', padding: '0.75rem 0.65rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.86rem', background: '#FFFFFF' }}
          >
            <option value="India">India</option>
            <option value="United States">United States</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="Canada">Canada</option>
            <option value="Australia">Australia</option>
            <option value="UAE">UAE</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
            State / Region
          </label>
          <input
            type="text"
            placeholder="e.g. Maharashtra"
            value={formData.state}
            onChange={e => setFormData(prev => ({ ...prev, state: e.target.value }))}
            style={{ width: '100%', padding: '0.75rem 0.85rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.86rem' }}
          />
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
          Brief Message / Notes (Optional)
        </label>
        <textarea
          placeholder={isContact ? 'How can our team assist you?' : 'Any specific timings or questions...'}
          rows={isContact ? 3 : 2}
          value={formData.message}
          onChange={e => setFormData(prev => ({ ...prev, message: e.target.value }))}
          style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '0.9rem', resize: 'vertical' }}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        style={{ padding: '0.85rem', background: '#bd1834', color: '#FFFFFF', border: 'none', borderRadius: '9999px', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem', transition: 'background 0.2s', opacity: submitting ? 0.7 : 1 }}
      >
        {submitting ? 'Submitting...' : isContact ? 'Send Message & Request Callback →' : 'Request Safe Callback →'}
      </button>
    </form>
  )
}
