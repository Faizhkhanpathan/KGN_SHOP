// client/src/pages/Admin/ManageProducts.jsx
import React, { useState } from 'react';
import { useGetProductsQuery, useDeleteProductMutation, useCreateProductMutation, useUpdateProductMutation, useUploadImageMutation } from '../../redux/api/productsApi';
import { Edit, Trash2, Plus, Upload, X, Search } from 'lucide-react';
import { formatPrice } from '../../utils/formatPrice';
import toast from 'react-hot-toast';

const ManageProducts = () => {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  
  const { data, isLoading, refetch } = useGetProductsQuery({ pageNumber: page, keyword });
  const [deleteProduct] = useDeleteProductMutation();
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [uploadImage, { isLoading: isUploading }] = useUploadImageMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '', price: '', wholesalePrice: '', discountPrice: '', category: 'pumps', brand: '', 
    stock: '', warranty: '', description: '', extraInfo: '', images: '', imageUrl: '',
    isFeatured: false, tags: ''
  });

  const handleOpenModal = (product = null) => {
    if (product) {
       setImageFile(null);
       setEditingId(product._id);
       setFormData({
         name: product.name,
         price: product.price,
         wholesalePrice: product.wholesalePrice || '',
         discountPrice: product.discountPrice || '',
         category: product.category,
         brand: product.brand,
         stock: product.stock,
         warranty: product.warranty || '',
         description: product.description,
         extraInfo: product.extraInfo || '',
         images: product.images?.join(',') || '',
         imageUrl: product.imageUrl || '',
         isFeatured: product.isFeatured || false,
         tags: product.tags?.join(',') || ''
       });
    } else {
       setImageFile(null);
       setEditingId(null);
       setFormData({
         name: '', price: '', wholesalePrice: '', discountPrice: '', category: 'pumps', brand: '', 
         stock: '', warranty: '', description: '', extraInfo: '', images: '', imageUrl: '',
         isFeatured: false, tags: ''
       });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id).unwrap();
        toast.success('Product deleted');
        refetch();
      } catch (err) {
        toast.error('Failed to delete product');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let finalImageUrl = formData.imageUrl;
      
      if (imageFile) {
        const imageFormData = new FormData();
        imageFormData.append('image', imageFile);
        const res = await uploadImage(imageFormData).unwrap();
        finalImageUrl = res.imageUrl;
      }

      const payload = {
        ...formData,
        price: Number(formData.price),
        wholesalePrice: formData.wholesalePrice ? Number(formData.wholesalePrice) : undefined,
        discountPrice: formData.discountPrice ? Number(formData.discountPrice) : undefined,
        stock: Number(formData.stock),
        imageUrl: finalImageUrl,
        images: formData.images ? formData.images.split(',').map(i => i.trim()).filter(i => i) : [],
        tags: formData.tags ? formData.tags.split(',').map(i => i.trim()).filter(i => i) : [],
      };

      if (editingId) {
        await updateProduct({ id: editingId, ...payload }).unwrap();
        toast.success('Product updated');
      } else {
        await createProduct(payload).unwrap();
        toast.success('Product added');
      }
      setIsModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Action failed');
    }
  };

  const handleBulkImport = () => {
    toast.success('Bulk CSV Import started (Mock)');
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 border-b pb-4">
        <h2 className="text-2xl font-bold font-heading text-gray-900">Manage Products</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            onClick={handleBulkImport}
            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-200 transition"
          >
            <Upload className="w-4 h-4" /> Import CSV
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-700 transition"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="mb-6 relative max-w-md">
         <input 
           type="text" 
           placeholder="Search products..." 
           value={keyword}
           onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
           className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
         />
         <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
      </div>

      <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-900">Product</th>
              <th className="px-6 py-4 font-bold text-gray-900">Category</th>
              <th className="px-6 py-4 font-bold text-gray-900">Price</th>
              <th className="px-6 py-4 font-bold text-gray-900">Stock</th>
              <th className="px-6 py-4 font-bold text-gray-900 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
               <tr><td colSpan="5" className="text-center py-8">Loading...</td></tr>
            ) : data?.products?.map((product) => (
              <tr key={product._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={product.images?.[0] || 'https://via.placeholder.com/50'} alt="" className="w-10 h-10 rounded object-cover border" />
                    <div>
                      <div className="font-semibold text-gray-900 truncate max-w-[200px]">{product.name}</div>
                      <div className="text-xs text-gray-500">{product.brand}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 capitalize">{product.category}</td>
                <td className="px-6 py-4 font-medium">{formatPrice(product.price)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.stock > 10 ? 'bg-green-100 text-green-800' : product.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                    {product.stock} in stock
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleOpenModal(product)} className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded transition"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(product._id)} className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded transition"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data?.pages > 1 && (
        <div className="flex justify-center mt-6 gap-2">
          {[...Array(data.pages).keys()].map(x => (
             <button 
               key={x+1} 
               onClick={() => setPage(x+1)}
               className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${page === x+1 ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
             >
               {x+1}
             </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold font-heading">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Product Name *</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Price *</label>
                  <input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Wholesale Price (Optional)</label>
                  <input type="number" value={formData.wholesalePrice} onChange={e => setFormData({...formData, wholesalePrice: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Category *</label>
                  <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 bg-white">
                    <option value="pumps">Pumps</option>
                    <option value="irrigation">Irrigation</option>
                    <option value="sprinklers">Sprinklers</option>
                    <option value="pipes">Pipes</option>
                    <option value="motors">Motors</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Brand</label>
                  <input type="text" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Stock *</label>
                  <input type="number" required value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Warranty</label>
                  <input type="text" placeholder="e.g. 2 Years" value={formData.warranty} onChange={e => setFormData({...formData, warranty: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2" />
                </div>
              </div>

              <div>
                 <label className="block text-sm font-medium mb-1">Description (Bio) *</label>
                 <textarea required rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2"></textarea>
              </div>

              <div>
                 <label className="block text-sm font-medium mb-1">Extra Info (Specifications)</label>
                 <textarea rows="2" value={formData.extraInfo} onChange={e => setFormData({...formData, extraInfo: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2"></textarea>
              </div>

              <div>
                 <label className="block text-sm font-medium mb-1">Product Image *</label>
                 <div className="flex items-center gap-4">
                   <input 
                     type="file" 
                     accept="image/*"
                     onChange={e => setImageFile(e.target.files[0])} 
                     className="w-full border rounded-lg p-2 focus:ring-2 bg-gray-50" 
                     required={!editingId && !formData.imageUrl}
                   />
                 </div>
                 {formData.imageUrl && !imageFile && (
                   <div className="mt-2 text-sm text-green-600 font-medium">
                     Current Image URL stored. Choose a new file to overwrite.
                   </div>
                 )}
                 {imageFile && (
                   <div className="mt-2 text-sm text-blue-600 font-medium">
                     New image selected, will upload on save.
                   </div>
                 )}
              </div>

              <div>
                 <label className="block text-sm font-medium mb-1">Tags (Comma separated)</label>
                 <input type="text" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2" placeholder="solar, heavy-duty, submersible" />
              </div>

              <div className="flex items-center gap-2 mt-4">
                 <input type="checkbox" id="isFeatured" checked={formData.isFeatured} onChange={e => setFormData({...formData, isFeatured: e.target.checked})} className="w-4 h-4 text-green-600 rounded" />
                 <label htmlFor="isFeatured" className="text-sm font-medium">Feature on Homepage</label>
              </div>

              <div className="border-t pt-4 mt-6 flex justify-end gap-2">
                 <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-lg font-bold text-gray-700 hover:bg-gray-50">Cancel</button>
                 <button type="submit" disabled={isCreating || isUpdating || isUploading} className="px-4 py-2 bg-green-600 rounded-lg font-bold text-white hover:bg-green-700 disabled:opacity-50 flex items-center justify-center">
                    {isUploading ? 'Uploading...' : isCreating || isUpdating ? 'Saving...' : 'Save Product'}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
