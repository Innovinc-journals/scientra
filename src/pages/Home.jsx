import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronRight, BookOpen, ShieldCheck, Globe, Activity, Eye, BarChart3, Download, Calendar, ArrowRight, X, Tag, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { api } from '../api/apiClient'

function EditorProfileCard({ editor }) {
  const [hasError, setHasError] = useState(false)
  const initials = editor.name.replace(/^(Dr\.|Prof\.)\s*/, '').split(' ').map(p => p[0]).join('').substring(0, 2)
  
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 group hover:border-primary-300/80 hover:shadow-[0_8px_30px_-6px_rgba(212,163,89,0.08)] transition-all duration-300 flex flex-col items-center text-center cursor-pointer relative">
      <div className="w-16 h-16 rounded-full border-2 border-primary-500/20 group-hover:border-primary-500/80 transition-colors flex items-center justify-center bg-primary-50 overflow-hidden mb-3.5 shadow-sm shrink-0">
        {hasError ? (
          <span className="text-sm font-bold text-primary-700">{initials}</span>
        ) : (
          <img
            src={editor.image}
            alt={editor.name}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
      </div>
      <h3 className="font-bold text-navy-950 text-xs mb-1.5 leading-tight">{editor.name}</h3>
      <span className="inline-block text-[9px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md uppercase tracking-wider mb-2">
        {editor.role}
      </span>
      <p className="text-gray-500 text-[10px] leading-snug font-medium">{editor.institution}</p>
    </div>
  )
}

export default function Home() {
  const [journals, setJournals] = useState([])
  const [articles, setArticles] = useState([])
  const [stats, setStats] = useState(null)
  const [newsItems, setNewsItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeResourceTab, setActiveResourceTab] = useState('authors')
  const [selectedNews, setSelectedNews] = useState(null)

  // Prefer API news when returned; otherwise compile news from loaded journals
  const allNews =
    newsItems.length > 0
      ? newsItems
      : journals.reduce((acc, journal) => {
          if (journal.news) {
            const journalNews = journal.news.map((item, idx) => ({
              id: `${journal.id}-news-${idx}`,
              title: item.title,
              summary: item.summary,
              image: item.image,
              category: journal.category || 'General Science',
              journalId: journal.id,
              journalTitle: journal.title,
              date: item.date || '13 Aug 2026'
            }))
            return [...acc, ...journalNews]
          }
          return acc
        }, [])

  const fmtStat = (val, fallback) =>
    typeof val === 'number' && val > 0 ? val.toLocaleString() : fallback

  const specificStats = [
    { value: fmtStat(stats?.authors, "15,000+"), label: "authors" },
    { value: stats?.countries != null && stats.countries > 0 ? stats.countries.toLocaleString() : "120+", label: "countries" },
    { value: fmtStat(stats?.downloads, "5M+"), label: "downloads" },
    { value: fmtStat(stats?.papers, "50,000+"), label: "research Papers" },
    { value: fmtStat(stats?.editors, "2,500+"), label: "editors" },
    { value: fmtStat(stats?.institutions, "3,000+"), label: "institutions" }
  ]

  const dummyEditors = [
    { name: "Dr. Sarah Chen", role: "Editor-in-Chief", institution: "Stanford University", image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400&h=400" },
    { name: "Prof. Michael Roberts", role: "Associate Editor", institution: "Oxford University", image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400&h=400" },
    { name: "Dr. Elena Rodriguez", role: "Review Editor", institution: "MIT", image: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400&h=400" },
    { name: "Prof. David Kim", role: "Guest Editor", institution: "Seoul National University", image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400&h=400" },
    { name: "Dr. James Wilson", role: "Senior Editor", institution: "Cambridge University", image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=400&h=400" }
  ]

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [journalsData, articlesData, statsData, newsData] = await Promise.all([
          api.journals.getAll(),
          api.articles.getTrending(),
          api.stats.get(),
          api.news.getAll({ page_size: 12 }),
          api.categories.getAll(),
          api.articles.getMostViewed(),
        ])
        setJournals(journalsData)
        setArticles(articlesData)
        setStats(statsData)
        setNewsItems(newsData || [])
      } catch (error) {
        console.error("Failed to fetch home data", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  const whyPublish = [
    { title: "Fast Peer Review", icon: <Activity className="w-5 h-5 text-primary-700" />, desc: "Rigorous and expedited review process." },
    { title: "Global Indexing", icon: <Globe className="w-5 h-5 text-primary-700" />, desc: "Maximum visibility in major scientific databases." },
    { title: "Open Access", icon: <BookOpen className="w-5 h-5 text-primary-700" />, desc: "Research freely available to the global community." },
    { title: "Expert Editors", icon: <ShieldCheck className="w-5 h-5 text-primary-700" />, desc: "Guided by renowned international researchers." },
  ]

  return (
    <div className="flex flex-col bg-[#f8fafc]">
      {/* Premium Gradient Hero with Glassmorphism Overlay */}
      <section className="relative min-h-[420px] w-full flex items-center bg-navy-950 overflow-hidden">
        {/* Glowing Background Orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-accent-600/10 rounded-full blur-[150px] pointer-events-none"></div>

        {/* Background Image with Deep Overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&q=80&w=2500" 
            className="w-full h-full object-cover opacity-50" 
            alt="Scientific Network Background" 
          />
          <div className="absolute inset-0 bg-navy-950/60"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 to-transparent"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col justify-center pt-12 pb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-3 mb-6 max-w-3xl"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl text-white tracking-tight font-extrabold leading-[1.1] drop-shadow-md">
              <span className="text-primary-500 bg-gradient-to-r from-primary-400 to-primary-500 bg-clip-text text-transparent">Scientra</span> Academic Publishing
            </h1>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full max-w-md bg-white/5 hover:bg-white/10 transition-colors backdrop-blur-md p-1.5 rounded-xl flex items-center border border-white/10 focus-within:border-primary-500/50 shadow-2xl mt-4"
          >
            <Search className="w-4 h-4 text-gray-400 ml-3 shrink-0" />
            <input 
              type="text"
              placeholder="Search journals, articles, authors..." 
              className="flex-grow bg-transparent border-none focus:outline-none text-white px-3 h-9 text-sm placeholder-gray-400"
            />
            <Button className="h-9 px-5 rounded-lg bg-primary-500 hover:bg-primary-600 text-navy-950 font-bold shrink-0 text-sm transition-all shadow-md shadow-primary-500/20 border-none">Search</Button>
          </motion.div>
        </div>

        {/* Bottom Right Stats Overlay (Compact / Modern Glassmorphism) */}
        <div className="absolute bottom-0 right-0 bg-navy-950/75 backdrop-blur-md px-6 py-4 flex gap-8 border-t border-l border-white/10 rounded-tl-3xl shadow-2xl">
          <div>
            <div className="text-lg font-black text-white mb-0.5 tracking-tight">3.9 million</div>
            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">researchers</div>
          </div>
          <div className="w-px h-8 bg-white/10"></div>
          <div>
            <div className="text-lg font-black text-white mb-0.5 tracking-tight">16 million</div>
            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">citations</div>
          </div>
          <div className="w-px h-8 bg-white/10"></div>
          <div>
            <div className="text-lg font-black text-white mb-0.5 tracking-tight">5.3 billion</div>
            <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">downloads</div>
          </div>
        </div>
      </section>



      {/* Featured Discoveries (Bento Grid) */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-black text-navy-950 tracking-tight">Featured Discoveries</h2>
              <p className="text-gray-500 text-sm mt-2">Explore groundbreaking research, editor's picks, and trending topics.</p>
            </div>
            <Link to="/journals">
              <Button variant="outline" className="border-gray-200 text-navy-900 hover:bg-gray-50 h-10 px-6 rounded-full text-sm font-semibold transition-colors">
                Explore All Content
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 h-auto md:h-[500px]">
            {/* Large Featured Article (spans 2 columns, 2 rows on desktop) */}
            {articles[0] && (
              <Link to={`/articles/${articles[0].id}`} className="group relative col-span-1 md:col-span-2 md:row-span-2 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 min-h-[300px]">
                <img 
                  src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=1200" 
                  alt="Featured Science" 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent"></div>
                
                <div className="absolute inset-0 p-8 flex flex-col justify-end z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="bg-primary-500 text-navy-950 text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded-md shadow-sm">
                      Featured Research
                    </span>
                    <span className="text-gray-300 text-xs font-medium flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> {articles[0].publishedDate || '2026'}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-2xl md:text-3xl leading-snug mb-3 group-hover:text-primary-400 transition-colors">
                    {articles[0].title}
                  </h3>
                  <p className="text-gray-300 text-sm line-clamp-2 max-w-xl">
                    {articles[0].abstract || articles[0].authors?.join(', ')}
                  </p>
                  <div className="mt-6 flex items-center gap-4 text-xs font-semibold text-gray-400">
                     <span className="text-white">{articles[0].journalTitle || 'Scientra Journal'}</span>
                     <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {articles[0].views?.toLocaleString() || '1,200'} Views</span>
                  </div>
                </div>
              </Link>
            )}

            {/* Top Right Card: Trending / Hot Topic */}
            {articles[1] && (
              <Link to={`/articles/${articles[1].id}`} className="group relative col-span-1 md:col-span-1 md:row-span-1 rounded-2xl overflow-hidden bg-[#f8fafc] border border-gray-100 p-6 flex flex-col hover:border-primary-300/70 hover:shadow-lg transition-all duration-300 min-h-[240px]">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-accent-500/10 to-transparent rounded-bl-full pointer-events-none"></div>
                <div className="flex items-start justify-between mb-3 relative z-10">
                  <span className="text-accent-600 text-[10px] font-bold uppercase tracking-wider">
                    Trending Now
                  </span>
                </div>
                <h3 className="font-bold text-navy-950 text-base leading-snug mb-2 group-hover:text-primary-600 transition-colors line-clamp-3 relative z-10">
                  {articles[1].title}
                </h3>
                <p className="text-gray-500 text-xs line-clamp-2 mb-4 flex-grow relative z-10">
                  {articles[1].authors ? articles[1].authors.join(', ') : 'Various Authors'}
                </p>
                <div className="mt-auto flex items-center justify-between text-[10px] font-bold text-navy-900 uppercase tracking-widest truncate relative z-10">
                  <span className="truncate mr-2">{articles[1].journalTitle}</span>
                  <ArrowRight className="w-4 h-4 text-primary-500 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </Link>
            )}

            {/* Bottom Right Card: Editor's Choice */}
            {articles[2] && (
               <Link to={`/articles/${articles[2].id}`} className="group relative col-span-1 md:col-span-1 md:row-span-1 rounded-2xl overflow-hidden bg-navy-950 text-white p-6 flex flex-col shadow-lg hover:shadow-xl transition-all duration-300 min-h-[240px]">
                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary-500/20 blur-2xl rounded-full pointer-events-none"></div>
                <div className="flex items-start justify-between mb-3 relative z-10">
                  <span className="text-primary-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Editor's Choice
                  </span>
                </div>
                <h3 className="font-bold text-white text-base leading-snug mb-2 group-hover:text-primary-400 transition-colors line-clamp-3 relative z-10">
                  {articles[2].title}
                </h3>
                <p className="text-gray-400 text-xs line-clamp-2 mb-4 flex-grow relative z-10">
                  {articles[2].authors ? articles[2].authors.join(', ') : 'Various Authors'}
                </p>
                <div className="mt-auto flex items-center justify-between text-[10px] font-bold text-gray-300 uppercase tracking-widest truncate relative z-10">
                  <span className="truncate mr-2">{articles[2].journalTitle}</span>
                  <ArrowRight className="w-4 h-4 text-primary-400 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Featured Journals Section */}
      <section className="py-16 bg-[#f8fafc] border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center max-w-2xl mx-auto mb-12">

            <h2 className="text-3xl font-black text-navy-950 mt-4 tracking-tight">Explore Our Journals</h2>
            <p className="text-gray-500 text-sm mt-2 leading-relaxed">
              Browse our peer-reviewed, open access scientific journals delivering high-impact discoveries and clinical research.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {journals.slice(0, 6).map((journal) => (
              <Link key={journal.id} to={`/journals/${journal.id}`} className="group block h-full">
                <div className="bg-[#f8fafc] rounded-2xl border border-gray-100 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.03)] hover:shadow-xl hover:border-primary-300/70 transition-all duration-300 flex flex-col h-full overflow-hidden relative">
                  <div className="aspect-[16/10] w-full overflow-hidden relative shrink-0 bg-gradient-to-br from-navy-900 to-navy-950">
                    {journal.coverImage ? (
                      <img
                        src={journal.coverImage}
                        alt={journal.title}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6">
                        <BookOpen className="w-12 h-12 text-primary-400/60" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent"></div>
                    <span className="absolute top-4 left-4 bg-navy-950/80 text-primary-400 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded-md">
                      {journal.category}
                    </span>
                  </div>
                  <div className="p-6 flex flex-col justify-between flex-grow">
                    <div>
                      <h3 className="font-bold text-navy-950 group-hover:text-primary-600 transition-colors text-lg line-clamp-2 leading-snug">
                        {journal.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 font-semibold mt-1">Editors: {journal.editors || 'Editorial Board'}</p>
                      
                      <div className="flex gap-4 mt-3 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 text-gray-500">
                          <Eye className="w-3.5 h-3.5 text-gray-400" />
                          {(Math.floor(Math.random() * 5000) + 1000).toLocaleString()} <span className="text-gray-400 font-normal">views</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-gray-500">
                          <BarChart3 className="w-3.5 h-3.5 text-gray-400" />
                          {(Math.floor(Math.random() * 15000) + 5000).toLocaleString()} <span className="text-gray-400 font-normal">impressions</span>
                        </span>
                      </div>
                      
                      <p className="text-xs text-gray-500 mt-3 line-clamp-2 leading-relaxed">
                        {journal.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                        Impact: <span className="text-primary-700 font-extrabold text-sm">{journal.impactFactor}</span>
                      </span>
                      <span className="text-xs font-bold text-primary-600 flex items-center group-hover:text-primary-700">
                        View Details <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-14 flex justify-center">
            <Link to="/journals">
              <Button className="rounded-full px-10 bg-navy-900 hover:bg-navy-950 text-white font-bold h-12 shadow-[0_8px_20px_-4px_rgba(15,23,42,0.3)] hover:shadow-[0_12px_25px_-4px_rgba(15,23,42,0.4)] transition-all flex items-center gap-2">
                View All Journals <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>



      {/* Resources & Hub Section (Compact Pills & Cards) */}
      <section className="py-10 bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-navy-950">Author Resources</h2>
            <div className="inline-flex bg-gray-50 rounded-full border border-gray-200 p-1">
              <button 
                onClick={() => setActiveResourceTab('authors')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${activeResourceTab === 'authors' ? 'bg-white shadow-sm border border-gray-200 text-navy-900' : 'text-gray-500 hover:text-navy-900'}`}
              >
                Authors
              </button>
              <button 
                onClick={() => setActiveResourceTab('editors')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${activeResourceTab === 'editors' ? 'bg-white shadow-sm border border-gray-200 text-navy-900' : 'text-gray-500 hover:text-navy-900'}`}
              >
                Editors
              </button>
            </div>
          </div>

          {activeResourceTab === 'authors' ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden group hover:border-primary-300 transition-all flex flex-col h-full cursor-pointer">
                <div className="h-20 overflow-hidden bg-gray-100">
                  <img src="https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-navy-900 text-sm mb-1">Find an article</h3>
                  <p className="text-gray-500 text-[10px] leading-snug">Browse our extensive collection of research.</p>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden group hover:border-primary-300 transition-all flex flex-col h-full cursor-pointer">
                <div className="h-20 overflow-hidden bg-gray-100">
                  <img src="https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-navy-900 text-sm mb-1">Find a topic</h3>
                  <p className="text-gray-500 text-[10px] leading-snug">Research Topics bringing experts together.</p>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden group hover:border-primary-300 transition-all flex flex-col h-full cursor-pointer">
                <div className="h-20 overflow-hidden bg-gray-100">
                  <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-navy-900 text-sm mb-1">Submit research</h3>
                  <p className="text-gray-500 text-[10px] leading-snug">Start your publishing journey here.</p>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden group hover:border-primary-300 transition-all flex flex-col h-full cursor-pointer">
                <div className="h-20 overflow-hidden bg-gray-100">
                  <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-navy-900 text-sm mb-1">Peer review</h3>
                  <p className="text-gray-500 text-[10px] leading-snug">Rigorous evaluation by expert panels.</p>
                </div>
              </div>

            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {dummyEditors.map((editor, i) => (
                <EditorProfileCard key={i} editor={editor} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Specific Stats Section */}
      <section className="bg-white py-8 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-6 text-center divide-x divide-gray-200">
            {specificStats.map((stat, i) => (
              <div key={i} className="flex flex-col items-center px-4">
                <div className="text-2xl font-bold text-navy-900">{stat.value}</div>
                <div className="text-xs text-gray-600 uppercase tracking-wider mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News Section (Frontiers Style Grid) */}
      {allNews.length >= 3 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10">
          <h2 className="text-2xl font-bold text-navy-950 mb-6">News</h2>
          <div className="flex flex-col gap-6">
            
            {/* Top Featured News (Full Width Split) */}
            <button 
              onClick={() => setSelectedNews(allNews[0])} 
              className="block group text-left w-full"
            >
              <div className="bg-white rounded-lg border border-gray-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] flex flex-col md:flex-row overflow-hidden hover:shadow-md transition-shadow h-[350px]">
                <div className="md:w-1/2 overflow-hidden bg-gray-100">
                  <img 
                    src={allNews[0].image} 
                    alt={allNews[0].title} 
                    className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500" 
                  />
                </div>
                <div className="md:w-1/2 p-8 flex flex-col justify-center">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">{allNews[0].category}</span>
                  <span className="text-[11px] text-gray-400 mb-4">Published on {allNews[0].date}</span>
                  <h3 className="text-2xl md:text-3xl font-semibold text-navy-900 leading-tight mb-4 group-hover:text-primary-600 transition-colors line-clamp-2">
                    {allNews[0].title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                    {allNews[0].summary}
                  </p>
                </div>
              </div>
            </button>

            {/* Second Row (Half Width) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[400px]">
              <button 
                onClick={() => setSelectedNews(allNews[1])} 
                className="bg-white rounded-lg border border-gray-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] overflow-hidden flex flex-col group hover:shadow-md transition-shadow text-left"
              >
                <div className="h-56 overflow-hidden bg-gray-100 shrink-0">
                  <img src={allNews[1].image} alt={allNews[1].title} className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500" />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">{allNews[1].category}</span>
                    <span className="text-[11px] text-gray-400">Published on {allNews[1].date}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-navy-900 leading-snug mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
                    {allNews[1].title}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-2">
                    {allNews[1].summary}
                  </p>
                </div>
              </button>

              <button 
                onClick={() => setSelectedNews(allNews[2])} 
                className="bg-white rounded-lg border border-gray-100 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] overflow-hidden flex flex-col group hover:shadow-md transition-shadow text-left"
              >
                <div className="h-56 overflow-hidden bg-gray-100 shrink-0">
                  <img src={allNews[2].image} alt={allNews[2].title} className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500" />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">{allNews[2].category}</span>
                    <span className="text-[11px] text-gray-400">Published on {allNews[2].date}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-navy-900 leading-snug mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
                    {allNews[2].title}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-2">
                    {allNews[2].summary}
                  </p>
                </div>
              </button>
            </div>

            <div className="flex justify-center mt-2">
              <Link to="/news">
                <Button variant="outline" className="rounded-full px-8 border-gray-300 text-gray-600 hover:bg-gray-50 h-9 text-sm">
                  See more news <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}



      {/* Why Publish with Us (Compact Cards) */}
      <section className="bg-white py-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-navy-900 mb-6 text-center">Publish with Scientra</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyPublish.map((item, i) => (
              <div key={i} className="bg-gray-50 p-6 rounded-lg border border-gray-100 shadow-sm flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <h3 className="text-sm font-bold text-navy-900 mb-2">{item.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Indexing (Trust Building Section) */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col md:flex-row gap-12">
        
        {/* Left: History & Mission */}
        <div className="md:w-1/2 space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-6 h-1 bg-primary-600 rounded"></span>
            <h2 className="text-lg font-bold text-navy-900 uppercase tracking-widest text-xs">Our Mission & History</h2>
          </div>
          <h3 className="text-2xl font-bold text-navy-950 leading-tight">
            Empowering Authors to Share Knowledge Globally.
          </h3>
          <p className="text-gray-700 leading-relaxed text-sm pt-2">
            Founded with the vision to break down barriers in scientific communication, Scientra has grown into a trusted home for thousands of researchers worldwide. We believe that critical research should not be locked behind paywalls. 
          </p>
          <p className="text-gray-700 leading-relaxed text-sm pb-4">
            Our commitment is to provide authors with rigorous peer review, rapid publication timelines, and maximum global visibility. When you publish with Scientra, you are joining a legacy of academic excellence and open-access innovation.
          </p>
          <Link to="/about">
            <Button variant="outline" className="text-navy-900 border-gray-300 h-9 text-sm">Read our full story</Button>
          </Link>
        </div>

        {/* Right: Indexed In & Partners */}
        <div className="md:w-1/2 bg-navy-950 rounded-2xl p-8 text-white shadow-xl">
          <h3 className="text-lg font-bold mb-2">Trusted & Indexed Internationally</h3>
          <p className="text-gray-400 text-xs mb-6">
            Our journals meet the highest standards of scientific rigor and are indexed in leading global databases to ensure your work is discoverable.
          </p>
          
          <div className="grid grid-cols-2 gap-3">
            {['Scopus', 'Web of Science', 'PubMed Central', 'Crossref', 'DOAJ', 'Google Scholar'].map((partner) => (
              <div key={partner} className="bg-navy-900 border border-navy-800 rounded-lg p-3 flex items-center justify-center text-center font-medium text-[11px] text-gray-300 hover:text-white hover:border-primary-500 transition-colors cursor-default">
                {partner}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- News Details Modal --- */}
      <AnimatePresence>
        {selectedNews && (
          <div className="fixed inset-0 bg-navy-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl overflow-hidden max-w-2xl w-full max-h-[85vh] overflow-y-auto relative shadow-2xl border border-gray-200/50 flex flex-col text-left font-sans"
            >
              {/* Top Banner Image */}
              <div className="h-64 md:h-72 w-full overflow-hidden relative shrink-0 bg-gray-100">
                <img 
                  src={selectedNews.image} 
                  alt={selectedNews.title} 
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setSelectedNews(null)}
                  className="absolute top-4 right-4 bg-white/90 hover:bg-white text-navy-950 hover:text-primary-600 p-2 rounded-full shadow-md transition-all hover:scale-105 border border-gray-100 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-4 bg-navy-950/80 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-xs font-bold text-primary-400 uppercase tracking-widest flex items-center gap-1.5 shadow-sm border border-white/10">
                  <Tag className="w-3.5 h-3.5" /> {selectedNews.category}
                </div>
              </div>

              {/* Body */}
              <div className="p-6 md:p-8 flex-1">
                <div className="flex items-center gap-1.5 text-gray-400 text-xs font-semibold mb-4">
                  <Calendar className="w-3.5 h-3.5" /> {selectedNews.date}
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-navy-950 leading-snug mb-5">
                  {selectedNews.title}
                </h2>

                {/* Journal Attribution Badge */}
                <div className="mb-6 p-4 bg-navy-50 rounded-2xl border border-navy-100/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-primary-600 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Source Journal</div>
                      <div className="text-sm font-semibold text-navy-950 leading-snug">{selectedNews.journalTitle}</div>
                    </div>
                  </div>
                  <Link 
                    to={`/journals/${selectedNews.journalId}`}
                    onClick={() => setSelectedNews(null)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-navy-200/80 text-xs font-bold text-navy-950 hover:bg-navy-50 transition-colors shadow-sm shrink-0"
                  >
                    View Journal <ExternalLink className="w-3.5 h-3.5 text-primary-600" />
                  </Link>
                </div>

                <div className="text-gray-700 leading-relaxed text-sm md:text-base font-light space-y-4 whitespace-pre-wrap">
                  {selectedNews.summary}
                </div>
              </div>

              {/* Footer close button */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end shrink-0">
                <Button 
                  onClick={() => setSelectedNews(null)} 
                  variant="outline" 
                  className="rounded-xl px-5 border-gray-300 text-gray-600 hover:bg-gray-100 h-9 text-xs"
                >
                  Close
                </Button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}
