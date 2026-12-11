import React, { useState } from 'react';
import { TRANSLATIONS } from '../translations';
import { ArrowLeft, Search, Store, Phone, UserPlus, Pencil, Trash2, X, User } from 'lucide-react';

export default function MyPeopleScreen({
  setCurrentScreen,
  lang,
  contacts,
  addContact,
  updateContact,
  deleteContact,
  startSendFlow
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formName, setFormName] = useState('');
  const [formHandle, setFormHandle] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formType, setFormType] = useState('person');
  const [formError, setFormError] = useState('');

  const getTranslatedName = (c) => {
    return t.contactNames?.[c.id] || c.name;
  };

  const filtered = contacts.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    const translated = getTranslatedName(c).toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      translated.includes(q) ||
      c.handle.toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q)
    );
  });

  const openAddModal = () => {
    setEditingContact(null);
    setFormName('');
    setFormHandle('');
    setFormPhone('');
    setFormType('person');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (c, e) => {
    e.stopPropagation();
    setEditingContact(c);
    setFormName(c.name);
    setFormHandle(c.handle);
    setFormPhone(c.phone || '');
    setFormType(c.type || 'person');
    setFormError('');
    setModalOpen(true);
  };

  const handleDelete = (c, e) => {
    e.stopPropagation();
    if (window.confirm(t.deleteContactConfirm)) {
      deleteContact(c.id);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError(t.nameRequiredError);
      return;
    }

    if (editingContact) {
      updateContact(editingContact.id, {
        name: formName,
        handle: formHandle,
        phone: formPhone,
        type: formType
      });
    } else {
      addContact({
        name: formName,
        handle: formHandle,
        phone: formPhone,
        type: formType
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="main-content">
      <div className="page-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button type="button" className="back-btn" onClick={() => setCurrentScreen('home')}>
            <ArrowLeft size={18} />
            <span>{t.back}</span>
          </button>
          <h2 className="page-title">{t.myPeople}</h2>
        </div>

        <button type="button" className="btn-add-person" onClick={openAddModal}>
          <UserPlus size={16} />
          <span>{t.addPerson}</span>
        </button>
      </div>

      <div style={{ position: 'relative', marginBottom: '16px' }}>
        <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: '#94a3b8' }} />
        <input
          type="text"
          placeholder={t.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>

      <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>
          {t.recentPeople} ({filtered.length})
        </span>
      </div>

      <div>
        {filtered.length === 0 ? (
          <div className="empty-state-box">
            <p style={{ color: '#64748b', fontWeight: '600', marginBottom: '10px' }}>
              {t.noContactsFound}
            </p>
            <button type="button" className="btn-outline-sm" onClick={openAddModal}>
              {t.addPerson}
            </button>
          </div>
        ) : (
          filtered.map((c) => (
            <div
              key={c.id}
              className="contact-card"
              onClick={() => startSendFlow({ contact: c })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  startSendFlow({ contact: c });
                }
              }}
            >
              <div className="contact-info" style={{ minWidth: 0, flex: 1 }}>
                <div
                  className="contact-avatar"
                  style={{ backgroundColor: c.avatarBg, color: c.avatarText }}
                >
                  {c.type === 'shop' ? <Store size={24} /> : c.initials}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="contact-name">{getTranslatedName(c)}</div>
                  <div className="contact-handle">{c.handle}</div>
                  {c.phone && (
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        marginTop: '2px'
                      }}
                    >
                      <Phone size={10} />
                      <span>{c.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <button
                  type="button"
                  className="icon-action-btn"
                  onClick={(e) => openEditModal(c, e)}
                  title={t.edit}
                  aria-label={t.edit}
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="icon-action-btn danger"
                  onClick={(e) => handleDelete(c, e)}
                  title={t.delete}
                  aria-label={t.delete}
                >
                  <Trash2 size={15} />
                </button>
                <button
                  type="button"
                  className="pay-btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    startSendFlow({ contact: c });
                  }}
                >
                  💸 {t.payPerson}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Contact Modal */}
      {modalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                {editingContact ? t.editContactTitle : t.addContactTitle}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setModalOpen(false)}
                aria-label={t.close}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="form-label" htmlFor="contact-name">
                  {t.contactNameLabel} *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="form-input"
                  placeholder={t.contactNamePlaceholder}
                  value={formName}
                  onChange={(e) => {
                    setFormName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  autoFocus
                />
                {formError && (
                  <p style={{ color: '#dc2626', fontSize: '12px', fontWeight: '700', marginTop: '4px' }}>
                    {formError}
                  </p>
                )}
              </div>

              <div>
                <label className="form-label" htmlFor="contact-upi">
                  {t.contactUpiLabel}
                </label>
                <input
                  id="contact-upi"
                  type="text"
                  className="form-input"
                  placeholder={t.contactUpiPlaceholder}
                  value={formHandle}
                  onChange={(e) => setFormHandle(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="contact-phone">
                  {t.contactPhoneLabel}
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  className="form-input"
                  placeholder={t.contactPhonePlaceholder}
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                />
              </div>

              <div>
                <span className="form-label">{t.contactTypeLabel}</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    className={`type-toggle-btn ${formType === 'person' ? 'active' : ''}`}
                    onClick={() => setFormType('person')}
                  >
                    <User size={16} />
                    <span>{t.typePerson}</span>
                  </button>
                  <button
                    type="button"
                    className={`type-toggle-btn ${formType === 'shop' ? 'active' : ''}`}
                    onClick={() => setFormType('shop')}
                  >
                    <Store size={16} />
                    <span>{t.typeShop}</span>
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  className="btn-block-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  {t.cancel}
                </button>
                <button type="submit" className="btn-block-primary">
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
