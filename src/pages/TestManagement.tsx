import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Test, TestPackage } from '../types';
import { 
  Plus, Search, TestTube, Edit, Trash2, Check, X, FileUp, 
  FileDown, Layers, Percent, ClipboardList, Info 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { TableSkeleton, EmptyState } from '../components/FeedbackStates';

const CATEGORIES = [
  'Biochemistry', 
  'Radiology', 
  'ECG', 
  'Genetic', 
  'Pathology'
];

export const TestManagement: React.FC = () => {
  const { tests, packages, addTest, updateTest, softDeleteTest, addPackage, bulkImportTests } = useApp();
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'catalog' | 'packages'>('catalog');

  // Search & filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Inline quick price edit states
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlinePrice, setInlinePrice] = useState<number>(0);

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeTest, setActiveTest] = useState<Test | null>(null);

  // Package builder state
  const [isPackageOpen, setIsPackageOpen] = useState(false);
  const [pkgName, setPkgName] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgSelectedTestIds, setPkgSelectedTestIds] = useState<string[]>([]);
  const [pkgDiscountPrice, setPkgDiscountPrice] = useState<number>(0);

  // CSV Importer state
  const [isCsvOpen, setIsCsvOpen] = useState(false);
  const [csvContent, setCsvContent] = useState('');

  // Add/Edit Form State (Individual Test)
  const [formData, setFormData] = useState({
    name: '',
    category: CATEGORIES[0],
    price: 300,
    homeCollection: true,
    sampleType: 'Serum',
    tat: '12 Hours',
    fastingRequired: false
  });

  // Toggle inline editing
  const handleStartInlineEdit = (test: Test) => {
    setInlineEditId(test.id);
    setInlinePrice(test.price);
  };

  const handleSaveInlineEdit = (test: Test) => {
    if (isNaN(inlinePrice) || inlinePrice <= 0) {
      toast.error('Please enter a valid numeric price.');
      return;
    }
    updateTest({ ...test, price: Number(inlinePrice) });
    setInlineEditId(null);
    toast.success(`Updated price for ${test.name} to ₹${inlinePrice}`);
  };

  // Add individual test
  const handleOpenAdd = () => {
    setFormData({
      name: '',
      category: CATEGORIES[0],
      price: 300,
      homeCollection: true,
      sampleType: 'Serum',
      tat: '12 Hours',
      fastingRequired: false
    });
    setIsAddOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.sampleType || !formData.tat) {
      toast.error('Please input all required test details.');
      return;
    }

    addTest({
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      homeCollection: formData.homeCollection,
      sampleType: formData.sampleType,
      tat: formData.tat,
      fastingRequired: formData.fastingRequired
    });

    setIsAddOpen(false);
    toast.success(`Registered new test: ${formData.name}`);
  };

  // Full Edit Modal Individual Test
  const handleOpenEdit = (test: Test) => {
    setActiveTest(test);
    setFormData({
      name: test.name,
      category: test.category,
      price: test.price,
      homeCollection: test.homeCollection,
      sampleType: test.sampleType,
      tat: test.tat,
      fastingRequired: test.fastingRequired
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTest) return;

    updateTest({
      ...activeTest,
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      homeCollection: formData.homeCollection,
      sampleType: formData.sampleType,
      tat: formData.tat,
      fastingRequired: formData.fastingRequired
    });

    setIsEditOpen(false);
    toast.success('Test configuration updated successfully.');
  };

  // Package builder calculations
  const calculatedOriginalPrice = tests
    .filter(t => pkgSelectedTestIds.includes(t.id))
    .reduce((sum, t) => sum + t.price, 0);

  const handleTogglePkgTest = (testId: string) => {
    if (pkgSelectedTestIds.includes(testId)) {
      setPkgSelectedTestIds(pkgSelectedTestIds.filter(id => id !== testId));
    } else {
      setPkgSelectedTestIds([...pkgSelectedTestIds, testId]);
    }
  };

  const handleCreatePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName || !pkgDesc || pkgSelectedTestIds.length === 0) {
      toast.error('Please input details and select at least one test.');
      return;
    }
    if (pkgDiscountPrice <= 0 || pkgDiscountPrice >= calculatedOriginalPrice) {
      toast.error('Discounted package price must be greater than zero and less than the original combined sum.');
      return;
    }

    addPackage({
      name: pkgName,
      description: pkgDesc,
      testIds: pkgSelectedTestIds,
      price: calculatedOriginalPrice,
      discountPrice: Number(pkgDiscountPrice)
    });

    setIsPackageOpen(false);
    setPkgName('');
    setPkgDesc('');
    setPkgSelectedTestIds([]);
    setPkgDiscountPrice(0);
    toast.success('New diagnostic package bundle created successfully!');
  };

  // CSV Importer Sample fill
  const handleFillSampleCsv = () => {
    const sample = `Test Name, Category, Price, Home Collection, Sample Type, TAT, Fasting Required\nCholesterol Total, Biochemistry, 250, Yes, Serum, 4 Hours, Yes\nUric Acid Serum, Biochemistry, 300, Yes, Serum, 6 Hours, Yes\nUltrasound Pelvis Scan, Radiology, 1600, No, Scan, 1 Hour, No\nPlatelet Count, Pathology, 199, Yes, EDTA Whole Blood, 4 Hours, No`;
    setCsvContent(sample);
  };

  const handleImportCsv = () => {
    if (!csvContent.trim()) {
      toast.error('Paste CSV rows first.');
      return;
    }
    const res = bulkImportTests(csvContent);
    setIsCsvOpen(false);
    setCsvContent('');

    if (res.errors.length > 0) {
      toast.error(`Import completed with errors! ${res.successCount} added. Checked error logs.`);
      console.error(res.errors);
    } else {
      toast.success(`Successfully imported all ${res.successCount} tests catalog rows.`);
    }
  };

  // CSV Exporter Simulation
  const handleExportCsv = () => {
    let headers = 'ID,Test Name,Category,Price,Home Collection,Sample Type,TAT,Fasting Required\n';
    const rows = tests
      .filter(t => !t.isArchived)
      .map(t => `${t.id},"${t.name}",${t.category},${t.price},${t.homeCollection ? 'Yes' : 'No'},"${t.sampleType}","${t.tat}",${t.fastingRequired ? 'Yes' : 'No'}`)
      .join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'millennium-diagnostic-tests-export.csv');
    a.click();
    toast.success('Test catalog catalog exported successfully!');
  };

  // Filter Catalog
  const filteredTests = tests.filter(t => {
    if (t.isArchived) return false;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.sampleType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      
      {/* Segmented control for pages view */}
      <div className="flex border-b border-gray-100 items-center justify-between">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'catalog' 
                ? 'border-primary text-primary' 
                : 'border-transparent text-charcoal-400 hover:text-charcoal-800'
            }`}
          >
            Diagnostic Test Catalog
          </button>
          <button
            onClick={() => setActiveTab('packages')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'packages' 
                ? 'border-primary text-primary' 
                : 'border-transparent text-charcoal-400 hover:text-charcoal-800'
            }`}
          >
            Test Package Bundles ({packages.filter(p => !p.isArchived).length})
          </button>
        </div>

        {/* Action triggers depending on tabs */}
        <div className="flex items-center gap-2 mb-2">
          {activeTab === 'catalog' ? (
            <>
              <button
                onClick={() => setIsCsvOpen(true)}
                className="flex items-center gap-1 px-3 py-1.5 border border-gray-100 hover:bg-gray-50 text-charcoal-600 rounded-lg text-xs font-semibold cursor-pointer"
              >
                <FileUp size={14} />
                <span>Bulk CSV Import</span>
              </button>
              <button
                onClick={handleExportCsv}
                className="flex items-center gap-1 px-3 py-1.5 border border-gray-100 hover:bg-gray-50 text-charcoal-600 rounded-lg text-xs font-semibold cursor-pointer"
              >
                <FileDown size={14} />
                <span>Export CSV</span>
              </button>
              <button
                onClick={handleOpenAdd}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg shadow hover:bg-primary-600 transition-all cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Individual Test</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsPackageOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg shadow hover:bg-primary-600 transition-all cursor-pointer"
            >
              <Layers size={14} />
              <span>Create Package Bundle</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === 'catalog' ? (
        <>
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                placeholder="Search catalog by name, sample code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-50"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-100 rounded-lg text-xs bg-gray-50 text-charcoal-600 focus:outline-none focus:ring-2"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Test Catalog Table */}
          {filteredTests.length === 0 ? (
            <EmptyState 
              title="No diagnostic tests matched keywords"
              description="Reset searching filters or import / create tests using the buttons above."
              onAction={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            />
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-gray-50 text-charcoal-600 font-bold border-b border-gray-100">
                    <tr>
                      <th className="p-4">Test Code</th>
                      <th className="p-4">Test Name</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Sample Requirements</th>
                      <th className="p-4">Home Collection</th>
                      <th className="p-4">TAT</th>
                      <th className="p-4">Fasting Needed</th>
                      <th className="p-4 text-right">Fee (INR)</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredTests.map((test) => (
                      <tr key={test.id} className="hover:bg-gray-50/40 transition-colors">
                        <td className="p-4 font-mono font-bold text-charcoal-600">{test.id}</td>
                        <td className="p-4 font-semibold text-charcoal-900">{test.name}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 bg-gray-100 text-charcoal-600 rounded-md font-medium text-[10px]">
                            {test.category}
                          </span>
                        </td>
                        <td className="p-4 text-charcoal-600">{test.sampleType}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            test.homeCollection 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                              : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {test.homeCollection ? 'AVAILABLE' : 'CLINIC ONLY'}
                          </span>
                        </td>
                        <td className="p-4 font-medium text-charcoal-600">{test.tat}</td>
                        <td className="p-4">
                          <span className={`text-[10px] font-bold ${test.fastingRequired ? 'text-primary' : 'text-charcoal-400'}`}>
                            {test.fastingRequired ? 'MANDATORY (12H)' : 'NO'}
                          </span>
                        </td>
                        
                        {/* Inline price edit td */}
                        <td className="p-4 text-right">
                          {inlineEditId === test.id ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <span className="text-gray-400">₹</span>
                              <input
                                type="number"
                                value={inlinePrice}
                                onChange={(e) => setInlinePrice(Number(e.target.value))}
                                className="w-16 px-1.5 py-1 border border-gray-300 rounded text-right focus:outline-none focus:ring-1 focus:ring-primary-100"
                                autoFocus
                              />
                              <button 
                                onClick={() => handleSaveInlineEdit(test)}
                                className="p-1 bg-primary text-white rounded hover:bg-primary-600 cursor-pointer"
                              >
                                <Check size={12} />
                              </button>
                              <button 
                                onClick={() => setInlineEditId(null)}
                                className="p-1 bg-gray-100 text-charcoal rounded hover:bg-gray-200 cursor-pointer"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ) : (
                            <div 
                              onClick={() => handleStartInlineEdit(test)}
                              className="font-bold font-mono text-charcoal-900 cursor-pointer hover:bg-gray-50 border border-transparent hover:border-gray-100 px-2 py-1 rounded inline-block"
                              title="Click to quick-edit Price"
                            >
                              ₹{test.price}
                            </div>
                          )}
                        </td>

                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleOpenEdit(test)}
                              className="p-1.5 hover:bg-gray-100 rounded text-charcoal-600"
                              title="Full Edit Test Config"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Archive diagnostic test ${test.name}?`)) {
                                  softDeleteTest(test.id);
                                  toast.success(`Archived ${test.name}`);
                                }
                              }}
                              className="p-1.5 hover:bg-red-50 rounded text-danger"
                              title="Archive Test"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Test Packages Section */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.filter(p => !p.isArchived).map((pkg) => {
              const combinedTestCount = pkg.testIds.length;
              return (
                <div key={pkg.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold font-mono text-charcoal-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
                        {pkg.id}
                      </span>
                      <div className="flex items-center gap-1 text-primary text-xs font-bold bg-primary-50 px-2.5 py-1 rounded-full">
                        <Percent size={12} />
                        <span>Save ₹{pkg.price - pkg.discountPrice}</span>
                      </div>
                    </div>

                    <h3 className="font-display font-bold text-base text-charcoal-900 leading-tight">
                      {pkg.name}
                    </h3>
                    <p className="text-xs text-charcoal-400 line-clamp-2">
                      {pkg.description}
                    </p>

                    {/* Includes count */}
                    <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100/50">
                      <div className="flex items-center gap-1.5 text-xs text-charcoal-800 font-semibold mb-1">
                        <ClipboardList size={14} className="text-primary" />
                        <span>Included Tests ({combinedTestCount})</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {pkg.testIds.map(tId => {
                          const name = tests.find(t => t.id === tId)?.name || tId;
                          return (
                            <span key={tId} className="text-[9px] bg-white text-charcoal-600 px-1.5 py-0.5 rounded border border-gray-100 font-semibold" title={name}>
                              {name.slice(0, 20)}...
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-50 mt-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase">Package Price:</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-bold text-charcoal-900 font-mono">₹{pkg.discountPrice}</span>
                        <span className="text-xs text-gray-400 line-through font-mono">₹{pkg.price}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        toast.error('Direct package editing is currently in administrative review.');
                      }}
                      className="px-3 py-1.5 border border-gray-100 hover:bg-gray-50 text-charcoal rounded text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Info size={12} />
                      <span>Configure</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Individual Test Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5 text-primary">
                <TestTube size={22} />
                <h3 className="font-display font-semibold text-lg text-charcoal-900">
                  Register Catalog Test
                </h3>
              </div>
              <button onClick={() => setIsAddOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                  Test Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lipase Serum Study"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Catalog Base Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs focus:outline-none focus:ring-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Sample Requirements *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. EDTA Whole Blood / Serum"
                    value={formData.sampleType}
                    onChange={(e) => setFormData({ ...formData, sampleType: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Report TAT *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 6 Hours / 24 Hours"
                    value={formData.tat}
                    onChange={(e) => setFormData({ ...formData, tat: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-50">
                <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.homeCollection}
                    onChange={(e) => setFormData({ ...formData, homeCollection: e.target.checked })}
                    className="rounded text-primary focus:ring-primary-50"
                  />
                  <span>Home Collection Available</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.fastingRequired}
                    onChange={(e) => setFormData({ ...formData, fastingRequired: e.target.checked })}
                    className="rounded text-primary focus:ring-primary-50"
                  />
                  <span>12-Hour Fasting Required</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600"
                >
                  Register Test
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Individual Test Modal */}
      {isEditOpen && activeTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5 text-charcoal-900">
                <Edit size={20} className="text-primary" />
                <h3 className="font-display font-semibold text-lg">
                  Edit Test Catalog Profile ({activeTest.id})
                </h3>
              </div>
              <button onClick={() => setIsEditOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                  Test Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Catalog Base Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Sample Requirements *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sampleType}
                    onChange={(e) => setFormData({ ...formData, sampleType: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Report TAT *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.tat}
                    onChange={(e) => setFormData({ ...formData, tat: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-50">
                <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.homeCollection}
                    onChange={(e) => setFormData({ ...formData, homeCollection: e.target.checked })}
                    className="rounded text-primary"
                  />
                  <span>Home Collection Available</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs text-charcoal-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.fastingRequired}
                    onChange={(e) => setFormData({ ...formData, fastingRequired: e.target.checked })}
                    className="rounded text-primary"
                  />
                  <span>12-Hour Fasting Required</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Package Builder Modal */}
      {isPackageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-primary">
                <Layers size={22} />
                <h3 className="font-display font-semibold text-lg text-charcoal-900">
                  Build Package Bundle
                </h3>
              </div>
              <button onClick={() => setIsPackageOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreatePackage} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Package Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master Lipid & Cardiac Risk Check"
                    value={pkgName}
                    onChange={(e) => setPkgName(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Short Bundle Description *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Crucial screening checkup for cardiovascular concerns"
                    value={pkgDesc}
                    onChange={(e) => setPkgDesc(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Test checklist selection */}
              <div>
                <label className="block text-xs font-bold text-charcoal-800 uppercase tracking-wider mb-2">
                  Select Associated Tests (Minimum 1) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-gray-100 rounded-lg p-3 max-h-52 overflow-y-auto bg-gray-50">
                  {tests.filter(t => !t.isArchived).map(test => (
                    <label key={test.id} className="flex items-center gap-2 p-2 bg-white rounded-md border border-gray-100/50 hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pkgSelectedTestIds.includes(test.id)}
                        onChange={() => handleTogglePkgTest(test.id)}
                        className="rounded text-primary focus:ring-primary-50"
                      />
                      <div className="min-w-0 text-left">
                        <p className="text-xs font-semibold text-charcoal-800 truncate leading-tight">{test.name}</p>
                        <span className="text-[10px] text-gray-400 font-mono font-bold">₹{test.price}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Financial calculations */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-50">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-[10px] text-gray-400 block font-bold uppercase">Combined Original Sum:</span>
                  <span className="text-lg font-bold text-charcoal-800 font-mono">₹{calculatedOriginalPrice}</span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-800 uppercase mb-1">
                    Special Discounted Price (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1999"
                    value={pkgDiscountPrice || ''}
                    onChange={(e) => setPkgDiscountPrice(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg font-mono text-xs focus:ring-primary-50"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsPackageOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-charcoal-400 hover:text-charcoal-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-600"
                >
                  Assemble Package
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* CSV Bulk Importer Modal */}
      {isCsvOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xl border border-gray-100 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-primary">
                <FileUp size={22} />
                <h3 className="font-display font-semibold text-lg text-charcoal-900">
                  Bulk CSV Test Importer
                </h3>
              </div>
              <button onClick={() => setIsCsvOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-charcoal">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-charcoal-400">
                Paste CSV rows directly below. The first row must serve as column headers: <span className="font-mono text-charcoal-800 bg-gray-100 px-1 py-0.5 rounded">Test Name, Category, Price, Home Collection (Yes/No), Sample Type, TAT, Fasting Required (Yes/No)</span>.
              </p>

              <textarea
                value={csvContent}
                onChange={(e) => setCsvContent(e.target.value)}
                placeholder="Test Name, Category, Price, Home Collection, Sample Type, TAT, Fasting Required"
                className="w-full h-44 p-3 bg-gray-50 border border-gray-100 rounded-lg text-xs font-mono focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary-50"
              />

              <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                <button
                  onClick={handleFillSampleCsv}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Fill Sample Mock CSV
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => setIsCsvOpen(false)}
                    className="px-3 py-1.5 border border-gray-100 hover:bg-gray-50 text-charcoal rounded text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleImportCsv}
                    className="px-4 py-1.5 bg-primary hover:bg-primary-600 text-white font-bold text-xs rounded shadow-md"
                  >
                    Import Catalog Rows
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
