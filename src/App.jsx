import React, { useState, useEffect } from 'react';
import {
  LogOut,
  Settings,
  AlertCircle,
  Loader
} from 'lucide-react';
import { supabase } from './supabaseClient';

const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [showAdminHint, setShowAdminHint] = useState(false);

  // Data categories and subcategories
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Form states
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingSubCategoryId, setEditingSubCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState({ name: '', icon: '', color: '#8B5CF6', description: '', slug: '' });
  const [subCategoryForm, setSubCategoryForm] = useState({ category_id: null, name: '', icon: '', color: '#8B5CF6', description: '', url: '', slug: '' });

  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' or 'sub_categories'

  // Check admin login
  useEffect(() => {
    const savedAdminStatus = localStorage.getItem('linkkami_admin_logged_in');
    if (savedAdminStatus === 'true') {
      setIsAdminLoggedIn(true);
    }
  }, []);

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [categoriesData, subCategoriesData] = await Promise.all([
        supabase.from('categories').select('*').order('created_at', { ascending: true }),
        supabase.from('sub_categories').select('*').order('created_at', { ascending: true })
      ]);

      if (categoriesData.error) throw categoriesData.error;
      if (subCategoriesData.error) throw subCategoriesData.error;

      setCategories(categoriesData.data || []);
      setSubCategories(subCategoriesData.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to realtime
  // useEffect(() => {
  //   if (!supabase) return;

  //   const catSubscription = supabase.from('categories').on('*', () => fetchData()).subscribe();
  //   const subCatSubscription = supabase.from('sub_categories').on('*', () => fetchData()).subscribe();

  //   return () => {
  //     catSubscription.unsubscribe();
  //     subCatSubscription.unsubscribe();
  //   };
  // }, []);

  // Admin functions
  const handleAdminLogin = (e) => {
    e.preventDefault();
    setLoginError('');

    if (loginForm.username === ADMIN_USERNAME && loginForm.password === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      localStorage.setItem('linkkami_admin_logged_in', 'true');
      setCurrentPage('admin');
      setLoginForm({ username: '', password: '' });
    } else {
      setLoginError('Username atau password salah!');
    }
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.setItem('linkkami_admin_logged_in', 'false');
    setCurrentPage('landing');
  };

  // Category functions
  const handleAddCategory = async () => {
    if (!categoryForm.name.trim() || !categoryForm.slug.trim()) {
      setError('Nama dan slug harus diisi!');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      if (editingCategoryId) {
        const { error: updateError } = await supabase
          .from('categories')
          .update(categoryForm)
          .eq('id', editingCategoryId);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('categories')
          .insert([categoryForm]);
        if (insertError) throw insertError;
      }

      setCategoryForm({ name: '', icon: '', color: '#8B5CF6', description: '', slug: '' });
      setEditingCategoryId(null);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan kategori');
    } finally {
      setSubmitting(false);
    }
  };

  // Sub-category functions
  const handleAddSubCategory = async () => {
    if (!subCategoryForm.name.trim() || !subCategoryForm.url.trim() || !subCategoryForm.category_id) {
      setError('Nama, kategori, dan URL harus diisi!');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      if (editingSubCategoryId) {
        const { error: updateError } = await supabase
          .from('sub_categories')
          .update(subCategoryForm)
          .eq('id', editingSubCategoryId);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('sub_categories')
          .insert([subCategoryForm]);
        if (insertError) throw insertError;
      }

      setSubCategoryForm({ category_id: null, name: '', icon: '', color: '#8B5CF6', description: '', url: '', slug: '' });
      setEditingSubCategoryId(null);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan sub-kategori');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini?')) return;

    try {
      setSubmitting(true);
      const { error: deleteError } = await supabase.from('categories').delete().eq('id', id);
      if (deleteError) throw deleteError;
      await fetchData();
    } catch (err) {
      setError(err.message || 'Gagal menghapus kategori');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSubCategory = async (id) => {
    if (!window.confirm('Yakin ingin menghapus sub-kategori ini?')) return;

    try {
      setSubmitting(true);
      const { error: deleteError } = await supabase.from('sub_categories').delete().eq('id', id);
      if (deleteError) throw deleteError;
      await fetchData();
    } catch (err) {
      setError(err.message || 'Gagal menghapus sub-kategori');
    } finally {
      setSubmitting(false);
    }
  };

  const getSubCategoriesForCategory = (categoryId) => {
    return subCategories.filter(sub => sub.category_id === categoryId);
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setCurrentPage('explore');
  };

  // ===== LOGIN PAGE =====
  if (!isAdminLoggedIn && currentPage === 'admin') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2d1b4e 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: '400px', background: 'white', borderRadius: '16px', padding: '2.5rem', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '32px', fontWeight: '800', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', margin: '0 0 0.5rem 0' }}>LinKami</h1>
            <p style={{ fontSize: '14px', color: '#64748b', margin: '0' }}>Panel Admin</p>
          </div>

          <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#1e293b' }}>Username</label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                placeholder="Masukkan username"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#8B5CF6'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#1e293b' }}>Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Masukkan password"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#8B5CF6'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            {loginError && (
              <div style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px', borderRadius: '8px', fontSize: '13px', fontWeight: '500' }}>
                {loginError}
              </div>
            )}

            <button
              type="submit"
              style={{
                padding: '12px',
                background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '14px',
                marginTop: '0.5rem'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              Masuk
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage('landing')}
              style={{
                padding: '12px',
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              Kembali
            </button>
          </form>

          {/* <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0f4f8', borderRadius: '8px', fontSize: '12px', color: '#475569' }}>
            <p style={{ margin: '0 0 0.5rem 0', fontWeight: '600' }}>Kredensial Demo:</p>
            <p style={{ margin: '0.25rem 0', fontFamily: 'monospace' }}>Username: <strong>admin</strong></p>
            <p style={{ margin: '0.25rem 0', fontFamily: 'monospace' }}>Password: <strong>admin123</strong></p>
          </div> */}
        </div>
      </div>
    );
  }

  // ===== ADMIN PANEL =====
  if (isAdminLoggedIn && currentPage === 'admin') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #f0f4f8 100%)' }}>
        <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', margin: '0 0 0.25rem 0', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>LinKami Panel Admin</h1>
            <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>Kelola Kategori & Sub-Kategori</p>
          </div>
          <button
            onClick={handleAdminLogout}
            style={{
              padding: '10px 20px',
              background: '#fee2e2',
              color: '#dc2626',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            onMouseEnter={(e) => { e.target.style.background = '#dc2626'; e.target.style.color = 'white'; }}
            onMouseLeave={(e) => { e.target.style.background = '#fee2e2'; e.target.style.color = '#dc2626'; }}
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>

        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #e2e8f0' }}>
            <button
              onClick={() => setActiveTab('categories')}
              style={{
                padding: '12px 24px',
                background: activeTab === 'categories' ? 'linear-gradient(135deg, #8B5CF6, #EC4899)' : 'transparent',
                color: activeTab === 'categories' ? 'white' : '#64748b',
                border: 'none',
                borderBottom: activeTab === 'categories' ? '3px solid #8B5CF6' : '3px solid transparent',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              📂 Kategori Utama ({categories.length})
            </button>
            <button
              onClick={() => setActiveTab('sub_categories')}
              style={{
                padding: '12px 24px',
                background: activeTab === 'sub_categories' ? 'linear-gradient(135deg, #8B5CF6, #EC4899)' : 'transparent',
                color: activeTab === 'sub_categories' ? 'white' : '#64748b',
                border: 'none',
                borderBottom: activeTab === 'sub_categories' ? '3px solid #8B5CF6' : '3px solid transparent',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              📋 Sub-Kategori ({subCategories.length})
            </button>
          </div>

          {error && (
            <div style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px', borderRadius: '8px', fontSize: '13px', fontWeight: '500', marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <AlertCircle size={16} style={{ marginTop: '0.25rem', flexShrink: 0 }} />
              {error}
            </div>
          )}

          {/* CATEGORIES TAB */}
          {activeTab === 'categories' && (
            <>
              {/* Add Category Form */}
              <div style={{ background: 'white', borderRadius: '12px', padding: '2rem', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0 0 1.5rem 0', color: '#1e293b' }}>
                  {editingCategoryId ? '✏️ Edit Kategori' : '➕ Tambah Kategori'}
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Nama Kategori</label>
                    <input
                      type="text"
                      placeholder="Contoh: 🎮 Hiburan"
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#8B5CF6'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Emoji</label>
                    <input
                      type="text"
                      placeholder="🎮"
                      value={categoryForm.icon}
                      onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        textAlign: 'center'
                      }}
                      maxLength="2"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Warna</label>
                    <input
                      type="color"
                      value={categoryForm.color}
                      onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                      style={{
                        width: '100%',
                        height: '44px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Slug</label>
                    <input
                      type="text"
                      placeholder="entertainment"
                      value={categoryForm.slug}
                      onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Deskripsi</label>
                  <textarea
                    placeholder="Deskripsi kategori..."
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      minHeight: '80px',
                      fontFamily: 'inherit',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleAddCategory}
                    disabled={submitting}
                    style={{
                      padding: '12px 24px',
                      background: submitting ? '#cbd5e1' : 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: submitting ? 'not-allowed' : 'pointer',
                      fontWeight: '600',
                      fontSize: '14px'
                    }}
                  >
                    {editingCategoryId ? '💾 Update Kategori' : '➕ Tambah Kategori'}
                  </button>
                  {editingCategoryId && (
                    <button
                      onClick={() => {
                        setEditingCategoryId(null);
                        setCategoryForm({ name: '', icon: '', color: '#8B5CF6', description: '', slug: '' });
                      }}
                      style={{
                        padding: '12px 24px',
                        background: '#f1f5f9',
                        color: '#475569',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px'
                      }}
                    >
                      ❌ Batal
                    </button>
                  )}
                </div>
              </div>

              {/* Categories List */}
              <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }}>
                <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e2e8f0' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0', color: '#1e293b' }}>📂 Semua Kategori</h2>
                </div>

                {loading ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                    <Loader size={24} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem', display: 'block' }} />
                    <p>Memuat kategori...</p>
                  </div>
                ) : categories.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                    <p>Belum ada kategori. Buat yang pertama!</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0px' }}>
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        style={{
                          padding: '1.5rem 2rem',
                          borderRight: '1px solid #e2e8f0',
                          borderBottom: '1px solid #e2e8f0',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <div style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '8px',
                              background: `${cat.color}20`,
                              border: `2px solid ${cat.color}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '20px'
                            }}>
                              {cat.icon}
                            </div>
                            <div>
                              <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>{cat.name}</h3>
                              <p style={{ margin: '0.25rem 0 0 0', fontSize: '12px', color: '#64748b' }}>Slug: {cat.slug}</p>
                            </div>
                          </div>
                          <p style={{ margin: '0.75rem 0 0 0', fontSize: '13px', color: '#64748b', lineHeight: '1.5' }}>{cat.description}</p>
                          <p style={{ margin: '0.5rem 0 0 0', fontSize: '12px', color: '#94a3b8' }}>{getSubCategoriesForCategory(cat.id).length} sub-kategori</p>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => {
                              setCategoryForm(cat);
                              setEditingCategoryId(cat.id);
                            }}
                            style={{
                              padding: '8px 12px',
                              background: '#f0f4f8',
                              border: '1px solid #e2e8f0',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: '600',
                              color: '#475569'
                            }}
                            onMouseEnter={(e) => { e.target.style.background = '#8B5CF6'; e.target.style.color = 'white'; e.target.style.borderColor = '#8B5CF6'; }}
                            onMouseLeave={(e) => { e.target.style.background = '#f0f4f8'; e.target.style.color = '#475569'; e.target.style.borderColor = '#e2e8f0'; }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            style={{
                              padding: '8px 12px',
                              background: '#fee2e2',
                              border: '1px solid #fecaca',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: '600',
                              color: '#dc2626'
                            }}
                            onMouseEnter={(e) => { e.target.style.background = '#dc2626'; e.target.style.color = 'white'; }}
                            onMouseLeave={(e) => { e.target.style.background = '#fee2e2'; e.target.style.color = '#dc2626'; }}
                          >
                            🗑️ Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* SUB-CATEGORIES TAB */}
          {activeTab === 'sub_categories' && (
            <>
              {/* Add Sub-Category Form */}
              <div style={{ background: 'white', borderRadius: '12px', padding: '2rem', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0 0 1.5rem 0', color: '#1e293b' }}>
                  {editingSubCategoryId ? '✏️ Edit Sub-Kategori' : '➕ Tambah Sub-Kategori'}
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Kategori Utama</label>
                    <select
                      value={subCategoryForm.category_id || ''}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, category_id: parseInt(e.target.value) })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="">Pilih Kategori</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Nama Sub-Kategori</label>
                    <input
                      type="text"
                      placeholder="LinKami Games"
                      value={subCategoryForm.name}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#8B5CF6'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Emoji</label>
                    <input
                      type="text"
                      placeholder="🎮"
                      value={subCategoryForm.icon}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, icon: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        textAlign: 'center'
                      }}
                      maxLength="2"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Warna</label>
                    <input
                      type="color"
                      value={subCategoryForm.color}
                      onChange={(e) => setSubCategoryForm({ ...subCategoryForm, color: e.target.value })}
                      style={{
                        width: '100%',
                        height: '44px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>URL Redirect</label>
                  <input
                    type="url"
                    placeholder="https://games.linkkami.com"
                    value={subCategoryForm.url}
                    onChange={(e) => setSubCategoryForm({ ...subCategoryForm, url: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#8B5CF6'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '0.5rem', color: '#475569' }}>Deskripsi</label>
                  <textarea
                    placeholder="Deskripsi sub-kategori..."
                    value={subCategoryForm.description}
                    onChange={(e) => setSubCategoryForm({ ...subCategoryForm, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      minHeight: '60px',
                      fontFamily: 'inherit',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleAddSubCategory}
                    disabled={submitting}
                    style={{
                      padding: '12px 24px',
                      background: submitting ? '#cbd5e1' : 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: submitting ? 'not-allowed' : 'pointer',
                      fontWeight: '600',
                      fontSize: '14px'
                    }}
                  >
                    {editingSubCategoryId ? '💾 Update Sub-Kategori' : '➕ Tambah Sub-Kategori'}
                  </button>
                  {editingSubCategoryId && (
                    <button
                      onClick={() => {
                        setEditingSubCategoryId(null);
                        setSubCategoryForm({ category_id: null, name: '', icon: '', color: '#8B5CF6', description: '', url: '', slug: '' });
                      }}
                      style={{
                        padding: '12px 24px',
                        background: '#f1f5f9',
                        color: '#475569',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px'
                      }}
                    >
                      ❌ Batal
                    </button>
                  )}
                </div>
              </div>

              {/* Sub-Categories List by Category */}
              {categories.map(cat => {
                const subs = getSubCategoriesForCategory(cat.id);
                if (subs.length === 0) return null;

                return (
                  <div key={cat.id} style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '1rem' }}>{cat.icon} {cat.name}</h3>
                    <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0px' }}>
                        {subs.map(sub => (
                          <div
                            key={sub.id}
                            style={{
                              padding: '1.5rem 2rem',
                              borderRight: '1px solid #e2e8f0',
                              borderBottom: '1px solid #e2e8f0',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                          >
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                <div style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '8px',
                                  background: `${sub.color}20`,
                                  border: `2px solid ${sub.color}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '20px'
                                }}>
                                  {sub.icon}
                                </div>
                                <div>
                                  <h4 style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>{sub.name}</h4>
                                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '12px', color: '#64748b' }}>Slug: {sub.slug}</p>
                                </div>
                              </div>
                              <p style={{ margin: '0.75rem 0 0 0', fontSize: '13px', color: '#64748b' }}>{sub.description}</p>
                              <p style={{ margin: '0.5rem 0 0 0', fontSize: '11px', color: '#94a3b8', wordBreak: 'break-all' }}>URL: {sub.url}</p>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                              <button
                                onClick={() => {
                                  setSubCategoryForm(sub);
                                  setEditingSubCategoryId(sub.id);
                                }}
                                style={{
                                  padding: '8px 12px',
                                  background: '#f0f4f8',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  color: '#475569'
                                }}
                                onMouseEnter={(e) => { e.target.style.background = '#8B5CF6'; e.target.style.color = 'white'; e.target.style.borderColor = '#8B5CF6'; }}
                                onMouseLeave={(e) => { e.target.style.background = '#f0f4f8'; e.target.style.color = '#475569'; e.target.style.borderColor = '#e2e8f0'; }}
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteSubCategory(sub.id)}
                                style={{
                                  padding: '8px 12px',
                                  background: '#fee2e2',
                                  border: '1px solid #fecaca',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  color: '#dc2626'
                                }}
                                onMouseEnter={(e) => { e.target.style.background = '#dc2626'; e.target.style.color = 'white'; }}
                                onMouseLeave={(e) => { e.target.style.background = '#fee2e2'; e.target.style.color = '#dc2626'; }}
                              >
                                🗑️ Hapus
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    );
  }

  // ===== LEARN MORE PAGE =====
  if (currentPage === 'learnmore') {
    return (
      <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2d1b4e 100%)', minHeight: '100vh' }}>
        {/* Navigation */}
        <div style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(139, 92, 246, 0.2)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', letterSpacing: '-1px' }}>LinKami</div>
          <button onClick={() => setCurrentPage('landing')} style={{ padding: '8px 16px', background: 'rgba(139, 92, 246, 0.2)', color: 'white', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>← Kembali</button>
        </div>

        {/* Content */}
        <div style={{ padding: '3rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'white', marginBottom: '1.5rem', textAlign: 'center' }}>📚 Tentang LinKami</h1>

          <div style={{ background: 'rgba(139, 92, 246, 0.1)', border: '2px solid rgba(139, 92, 246, 0.3)', borderRadius: '16px', padding: '2rem', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#8B5CF6', marginBottom: '1rem' }}>🎯 Misi Kami</h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1rem', lineHeight: '1.8', margin: '0' }}>
              LinKami adalah platform agregator konten terpadu yang dirancang untuk memberikan akses mudah ke ribuan sumber hiburan, edukasi, bisnis, dan lifestyle. Kami percaya bahwa informasi dan hiburan berkualitas harus mudah diakses oleh semua orang.
            </p>
          </div>

          <div style={{ background: 'rgba(236, 72, 153, 0.1)', border: '2px solid rgba(236, 72, 153, 0.3)', borderRadius: '16px', padding: '2rem', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#EC4899', marginBottom: '1rem' }}>✨ Fitur Unggulan</h2>
            <ul style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1rem', lineHeight: '2', margin: '0', paddingLeft: '2rem' }}>
              <li>📂 Kategori Lengkap - Hiburan, Edukasi, Bisnis, Lifestyle, dan banyak lagi</li>
              <li>🔗 Kumpulan Link Premium - Ribuan pilihan konten terbaik di internet</li>
              <li>⚡ Akses Cepat - Interface yang intuitif dan mudah digunakan</li>
              <li>🎨 Desain Modern - Pengalaman visual yang menyenangkan dan responsif</li>
              <li>🔄 Update Berkala - Konten baru ditambahkan secara rutin</li>
            </ul>
          </div>

          <div style={{ background: 'rgba(6, 182, 212, 0.1)', border: '2px solid rgba(6, 182, 212, 0.3)', borderRadius: '16px', padding: '2rem', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#06B6D4', marginBottom: '1rem' }}>🚀 Cara Menggunakan</h2>
            <ol style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '1rem', lineHeight: '2', margin: '0', paddingLeft: '2rem' }}>
              <li><strong>Jelajahi Kategori</strong> - Pilih kategori yang sesuai dengan minat Anda</li>
              <li><strong>Lihat Koleksi</strong> - Temukan berbagai konten pilihan dalam kategori tersebut</li>
              <li><strong>Buka Konten</strong> - Klik pada konten yang Anda inginkan untuk membukanya</li>
              <li><strong>Nikmati</strong> - Akses konten berkualitas langsung dari browser Anda</li>
            </ol>
          </div>

          <div style={{ background: 'rgba(139, 92, 246, 0.1)', border: '2px solid rgba(139, 92, 246, 0.3)', borderRadius: '16px', padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#8B5CF6', marginBottom: '1.5rem' }}>📊 Statistik LinKami</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>{categories.length}</div>
                <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Kategori</div>
              </div>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #EC4899, #06B6D4)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>{subCategories.length}</div>
                <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Konten</div>
              </div>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #06B6D4, #8B5CF6)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>∞</div>
                <div style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Kemungkinan</div>
              </div>
            </div>
            <button
              onClick={() => setCurrentPage('landing')}
              style={{
                padding: '14px 32px',
                background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '16px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => { e.target.style.transform = 'translateY(-3px)'; e.target.style.boxShadow = '0 10px 25px rgba(139, 92, 246, 0.4)'; }}
              onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = 'none'; }}
            >
              🚀 Mulai Jelajahi Sekarang
            </button>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '2rem', textAlign: 'center', borderTop: '1px solid rgba(139, 92, 246, 0.2)', color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.9rem', marginTop: '3rem' }}>
          <p>© 2026 LinKami. Semua hak dilindungi. Dibuat dengan ✨ untuk pecinta hiburan digital.</p>
        </div>
      </div>
    );
  }

  // ===== EXPLORE PAGE =====
  if (currentPage === 'explore') {
    if (!selectedCategory) {
      return (
        <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2d1b4e 100%)', minHeight: '100vh' }}>
          <div style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(139, 92, 246, 0.2)' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', letterSpacing: '-1px' }}>LinKami</div>
            <button onClick={() => setCurrentPage('landing')} style={{ padding: '8px 16px', background: 'rgba(139, 92, 246, 0.2)', color: 'white', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>← Kembali</button>
          </div>
          <div style={{ textAlign: 'center', padding: '3rem 2rem', color: 'rgba(255, 255, 255, 0.7)' }}>
            <p>Pilih kategori terlebih dahulu</p>
          </div>
        </div>
      );
    }

    const subs = getSubCategoriesForCategory(selectedCategory.id);

    return (
      <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2d1b4e 100%)', minHeight: '100vh' }}>
        {/* Navigation */}
        <div style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(139, 92, 246, 0.2)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', letterSpacing: '-1px' }}>LinKami</div>
          <button onClick={() => setCurrentPage('landing')} style={{ padding: '8px 16px', background: 'rgba(139, 92, 246, 0.2)', color: 'white', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>← Kembali ke Beranda</button>
        </div>

        {/* Category Header */}
        <div style={{ padding: '3rem 2rem', textAlign: 'center', borderBottom: '1px solid rgba(139, 92, 246, 0.2)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{selectedCategory.icon}</div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'white', marginBottom: '0.5rem' }}>{selectedCategory.name}</h1>
          <p style={{ fontSize: '1rem', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>{selectedCategory.description}</p>
        </div>

        {/* Sub-categories Grid */}
        <div style={{ padding: '3rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'white', marginBottom: '2rem' }}>
            {subs.length} Pilihan Konten Tersedia
          </h2>

          {subs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'rgba(255, 255, 255, 0.7)' }}>
              <p>Belum ada konten untuk kategori ini</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
              {subs.map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => window.open(sub.url, '_blank')}
                  style={{
                    background: `linear-gradient(135deg, ${sub.color}22, ${sub.color}11)`,
                    border: `2px solid ${sub.color}66`,
                    borderRadius: '12px',
                    padding: '1.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.borderColor = sub.color;
                    e.currentTarget.style.boxShadow = `0 12px 25px ${sub.color}40`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = `${sub.color}66`;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '2rem' }}>{sub.icon}</div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: '0' }}>{sub.name}</h3>
                  </div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginBottom: '1rem', flex: '1', lineHeight: '1.5' }}>{sub.description}</p>
                  <button
                    style={{
                      padding: '10px 16px',
                      background: `${sub.color}`,
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '14px',
                      transition: 'all 0.2s',
                      alignSelf: 'flex-start'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.opacity = '0.8';
                      e.target.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.opacity = '1';
                      e.target.style.transform = 'scale(1)';
                    }}
                  >
                    🔗 Buka Sekarang
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ===== LANDING PAGE (BAHASA INDONESIA) =====
  return (
    <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #2d1b4e 100%)', minHeight: '100vh', overflow: 'hidden' }}>
      {/* Navigation */}
      <div style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(139, 92, 246, 0.2)' }}>
        <div style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', letterSpacing: '-1px' }}>LinKami</div>

        <button
          onClick={() => setShowAdminHint(!showAdminHint)}
          onDoubleClick={() => setCurrentPage('admin')}
          style={{
            padding: '8px 16px',
            background: 'transparent',
            color: 'rgba(255, 255, 255, 0.3)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '12px',
            transition: 'all 0.2s'
          }}
          title="Klik dua kali untuk masuk admin"
          onMouseEnter={(e) => {
            e.target.style.color = 'rgba(139, 92, 246, 0.6)';
            e.target.style.borderColor = 'rgba(139, 92, 246, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.color = 'rgba(255, 255, 255, 0.3)';
            e.target.style.borderColor = 'rgba(139, 92, 246, 0.2)';
          }}
        >
          <Settings size={14} style={{ display: 'inline', marginRight: '4px' }} />
        </button>
      </div>

      {/* {showAdminHint && (
        <div style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)', padding: '1rem 2rem', color: 'rgba(255, 255, 255, 0.7)', fontSize: '12px' }}>
          💡 <strong>Tip:</strong> Klik dua kali tombol pengaturan untuk masuk Admin
        </div>
      )} */}

      {/* Hero Section */}
      <div style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: '800', color: 'white', marginBottom: '1rem', lineHeight: '1.2', letterSpacing: '-2px' }}>
          Dunia Hiburan
          <div style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899, #06B6D4)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>Tanpa Batas</div>
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '2.5rem', lineHeight: '1.8' }}>
          Temukan ribuan konten hiburan, edukasi, bisnis, dan lifestyle dalam satu platform premium. LinKami adalah gerbang Anda menuju pengalaman digital yang tak terbatas.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setCurrentPage('explore')}
            style={{ padding: '14px 32px', background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '16px', transition: 'all 0.3s' }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-3px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            🚀 Jelajahi Sekarang
          </button>
          <button
            onClick={() => setCurrentPage('learnmore')}
            style={{ padding: '14px 32px', background: 'rgba(139, 92, 246, 0.2)', color: 'white', border: '2px solid #8B5CF6', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '16px', transition: 'all 0.3s' }}
            onMouseEnter={(e) => { e.target.style.background = 'rgba(139, 92, 246, 0.3)'; e.target.style.transform = 'translateY(-3px)'; }}
            onMouseLeave={(e) => { e.target.style.background = 'rgba(139, 92, 246, 0.2)'; e.target.style.transform = 'translateY(0)'; }}
          >
            📚 Pelajari Lebih Lanjut
          </button>
        </div>
      </div>

      {/* Categories Section */}
      <div style={{ padding: '3rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '700', color: 'white', marginBottom: '0.5rem' }}>📂 Jelajahi Kategori Kami</h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '1rem' }}>Pilih kategori favorit Anda dan nikmati konten terbaik</p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'rgba(255, 255, 255, 0.7)' }}>
            <Loader size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem', display: 'block' }} />
            <p>Memuat kategori...</p>
          </div>
        ) : error ? (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', padding: '1.5rem', color: '#ef4444' }}>
            ❌ {error}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            {categories.map((cat) => {
              const subs = getSubCategoriesForCategory(cat.id);
              return (
                <div
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat)}
                  style={{
                    background: `linear-gradient(135deg, ${cat.color}33, ${cat.color}11)`,
                    border: `2px solid ${cat.color}66`,
                    borderRadius: '16px',
                    padding: '2rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-10px)';
                    e.currentTarget.style.borderColor = cat.color;
                    e.currentTarget.style.boxShadow = `0 15px 30px ${cat.color}40`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = `${cat.color}66`;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '2.5rem' }}>{cat.icon}</div>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'white', margin: '0' }}>{cat.name}</h3>
                  </div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: '1.5' }}>{cat.description}</p>

                  {/* Sub-categories list */}
                  <div style={{ paddingTop: '1rem', borderTop: `1px solid ${cat.color}33` }}>
                    <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '0.5rem', fontWeight: '600' }}>Pilihan populer:</div>
                    <ul style={{ margin: '0', padding: '0', listStyle: 'none' }}>
                      {subs.slice(0, 3).map(sub => (
                        <li key={sub.id} style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', padding: '0.25rem 0', cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); window.open(sub.url, '_blank'); }}>
                          • {sub.name}
                        </li>
                      ))}
                      {subs.length > 3 && <li style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)', padding: '0.25rem 0' }}>+ {subs.length - 3} lainnya...</li>}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '2rem', textAlign: 'center', borderTop: '1px solid rgba(139, 92, 246, 0.2)', color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.9rem', marginTop: '3rem' }}>
        <p>© 2026 LinKami. Semua hak dilindungi. Dibuat dengan ✨ untuk pecinta hiburan digital.</p>
      </div>

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

export default App;
