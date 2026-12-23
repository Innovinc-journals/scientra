import React, { useEffect, useState } from 'react'
import { Layers, BookOpen, Plus, Hash } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { FormError, FormNotice } from '../../components/auth/AuthCard'
import { api } from '../../api/apiClient'
import { toApiError } from '../../api/errors'

export default function AdminCatalog() {
  const [categories, setCategories] = useState([])
  const [journals, setJournals] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Category creation state (omit id — backend generates it)
  const [catForm, setCatForm] = useState({
    name: '',
    description: '',
    color_gradient: '',
    display_order: 0,
  })
  const [creatingCat, setCreatingCat] = useState(false)

  // Journal creation state (omit id — backend generates it; ISSN omitted for now)
  const [journalForm, setJournalForm] = useState({
    category_id: '',
    title: '',
    description: '',
  })
  const [creatingJournal, setCreatingJournal] = useState(false)

  // Update ISSN / Identifiers on existing journal
  const [identForm, setIdentForm] = useState({
    journal_id: '',
    issn: '',
  })
  const [updatingIdent, setUpdatingIdent] = useState(false)

  const loadCategories = () => {
    api.categories
      .getAll({ page_size: 100 })
      .then((list) => {
        setCategories(list || [])
        if (list?.length && !journalForm.category_id) {
          setJournalForm((prev) => ({ ...prev, category_id: list[0].id }))
        }
      })
      .catch(() => {})
  }

  const loadJournals = () => {
    api.journals
      .getAll({ page_size: 100 })
      .then((list) => {
        setJournals(list || [])
        if (list?.length && !identForm.journal_id) {
          setIdentForm({
            journal_id: list[0].id,
            issn: list[0].issn || '',
          })
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadCategories()
    loadJournals()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCreateCategory = async (e) => {
    e.preventDefault()
    setCreatingCat(true)
    setError('')
    setNotice('')
    try {
      const created = await api.admin.createCategory({
        name: catForm.name.trim(),
        description: catForm.description.trim(),
        color_gradient: catForm.color_gradient.trim(),
        display_order: Number(catForm.display_order) || 0,
      })
      setCatForm({ name: '', description: '', color_gradient: '', display_order: 0 })
      setNotice(`Category "${created?.name || catForm.name}" created (ID: ${created?.id || 'generated'}).`)
      loadCategories()
    } catch (err) {
      setError(toApiError(err).message)
    } finally {
      setCreatingCat(false)
    }
  }

  const handleCreateJournal = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setCreatingJournal(true)
    try {
      const created = await api.admin.createJournal({
        category_id: journalForm.category_id,
        title: journalForm.title.trim(),
        description: journalForm.description.trim(),
      })
      setJournalForm((prev) => ({ ...prev, title: '', description: '' }))
      setNotice(`Journal "${created?.title || journalForm.title}" created (ID: ${created?.id || 'generated'}).`)
      loadJournals()
    } catch (err) {
      setError(toApiError(err).message)
    } finally {
      setCreatingJournal(false)
    }
  }

  const handleUpdateIdentifiers = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    if (!identForm.journal_id) {
      setError('Please select a journal.')
      return
    }
    const trimmedIssn = identForm.issn.trim()
    if (trimmedIssn && !/^\d{4}-\d{3}[\dX]$/.test(trimmedIssn)) {
      setError('ISSN must be in 1234-567X format (or leave blank to clear).')
      return
    }
    setUpdatingIdent(true)
    try {
      await api.admin.updateJournalIdentifiers(identForm.journal_id, {
        issn: trimmedIssn || null,
      })
      setNotice(`Updated ISSN for "${identForm.journal_id}".`)
      loadJournals()
    } catch (err) {
      setError(toApiError(err).message)
    } finally {
      setUpdatingIdent(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-navy-950">Academic Catalog (Categories &amp; Journals)</h2>
        <p className="text-gray-500 text-sm mt-1">
          Create new subject categories and journals. The backend generates the ID automatically.
        </p>
      </div>

      <FormError message={error} />
      <FormNotice message={notice} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Category */}
        <form onSubmit={handleCreateCategory} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Layers className="w-5 h-5 text-primary-600" />
            <h3 className="text-lg font-bold text-navy-950">Create Category</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Category Name *</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={150}
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              placeholder="e.g. Computer Science"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
            <textarea
              rows={3}
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              placeholder="Computing and information systems journals"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-navy-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Color Gradient (optional)</label>
              <input
                type="text"
                value={catForm.color_gradient}
                onChange={(e) => setCatForm({ ...catForm, color_gradient: e.target.value })}
                placeholder="from-blue-500 to-indigo-500"
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs text-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Display Order</label>
              <input
                type="number"
                value={catForm.display_order}
                onChange={(e) => setCatForm({ ...catForm, display_order: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs text-navy-900"
              />
            </div>
          </div>

          <Button type="submit" disabled={creatingCat} className="w-full gap-1.5">
            <Plus className="w-4 h-4" />
            {creatingCat ? 'Creating Category...' : 'Create Category'}
          </Button>
        </form>

        {/* Create Journal */}
        <form onSubmit={handleCreateJournal} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <BookOpen className="w-5 h-5 text-primary-600" />
            <h3 className="text-lg font-bold text-navy-950">Create Journal</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Category *</label>
            <select
              required
              value={journalForm.category_id}
              onChange={(e) => setJournalForm({ ...journalForm, category_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-navy-900"
            >
              <option value="" disabled>
                -- Select Category --
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Journal Title *</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={255}
              value={journalForm.title}
              onChange={(e) => setJournalForm({ ...journalForm, title: e.target.value })}
              placeholder="Journal of Example Computing"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={journalForm.description}
              onChange={(e) => setJournalForm({ ...journalForm, description: e.target.value })}
              placeholder="Research in computing and information systems."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-navy-900"
            />
          </div>

          <Button type="submit" disabled={creatingJournal} className="w-full gap-1.5">
            <Plus className="w-4 h-4" />
            {creatingJournal ? 'Creating Journal...' : 'Create Journal'}
          </Button>
        </form>
      </div>

      {/* Update Journal ISSN later */}
      <form onSubmit={handleUpdateIdentifiers} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <Hash className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-bold text-navy-950">Update Journal ISSN</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Journal *</label>
            <select
              required
              value={identForm.journal_id}
              onChange={(e) => {
                const selected = journals.find((j) => j.id === e.target.value)
                setIdentForm({ journal_id: e.target.value, issn: selected?.issn || '' })
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-navy-900"
            >
              <option value="" disabled>
                -- Select Journal --
              </option>
              {journals.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} {j.issn ? `(${j.issn})` : '(No ISSN)'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">ISSN (Format: 1234-567X)</label>
            <input
              type="text"
              value={identForm.issn}
              onChange={(e) => setIdentForm({ ...identForm, issn: e.target.value })}
              placeholder="1234-567X"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm font-mono text-navy-900"
            />
          </div>
        </div>
        <Button type="submit" disabled={updatingIdent}>
          {updatingIdent ? 'Saving ISSN...' : 'Save Journal ISSN'}
        </Button>
      </form>
    </div>
  )
}
