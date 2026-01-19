import { useState, useEffect } from 'react';
import { type Customer } from '../db/database';
import { db } from '../db/database';
import CustomerList from '../components/CustomerList';
import CustomerModal from '../components/CustomerModal';
import { Users, Plus } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>();
  const [loading, setLoading] = useState(true);

  // Müşterileri yükle
  const loadCustomers = async () => {
    try {
      const customerList = await db.customers.toArray();
      setCustomers(customerList);
    } catch (error) {
      console.error('Müşteriler yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Yeni müşteri ekle
  const handleAddCustomer = async (customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const now = new Date();
      await db.customers.add({
        ...customerData,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      });
      await loadCustomers();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Müşteri eklenirken hata:', error);
    }
  };

  // Müşteri düzenle
  const handleEditCustomer = async (customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editingCustomer) return;

    try {
      await db.customers.update(editingCustomer.id, {
        ...customerData,
        updatedAt: new Date(),
      });
      await loadCustomers();
      setIsModalOpen(false);
      setEditingCustomer(undefined);
    } catch (error) {
      console.error('Müşteri düzenlenirken hata:', error);
    }
  };

  // Müşteri sil
  const handleDeleteCustomer = async (id: string) => {
    if (!window.confirm('Bu müşteri silinecek. Emin misiniz?')) return;

    try {
      await db.customers.delete(id);
      await loadCustomers();
    } catch (error) {
      console.error('Müşteri silinirken hata:', error);
    }
  };

  // Modal açılışında
  const openNewCustomer = () => {
    setEditingCustomer(undefined);
    setIsModalOpen(true);
  };

  const openEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(undefined);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <p className="text-gray-500">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Müşteriler</h2>
            <p className="text-sm text-gray-600 mt-1">
              Toplam {customers.length} müşteri kaydı
            </p>
          </div>
        </div>
        <button
          onClick={openNewCustomer}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm hover:shadow-md"
        >
          <Plus className="w-5 h-5" />
          Yeni Müşteri
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Henüz müşteri eklenmedi"
          description="İşlemleri belirli müşterilerle ilişkilendirmek için müşteri ekleyin"
          actionLabel="İlk Müşteri Ekle"
          onAction={openNewCustomer}
        />
      ) : (
        /* Customer List */
        <CustomerList
          customers={customers}
          onEdit={openEditCustomer}
          onDelete={handleDeleteCustomer}
        />
      )}

      {/* Customer Modal */}
      {isModalOpen && (
        <CustomerModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={editingCustomer ? handleEditCustomer : handleAddCustomer}
          initialData={editingCustomer}
        />
      )}
    </div>
  );
}
