import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import InvoiceTemplate from './InvoiceTemplate';

export default function InvoiceView({ isPrintMode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const secret = searchParams.get('secret');
        const config = {};
        if (secret) {
          config.params = { secret };
        }
        const { data } = await api.get(`/invoices/${id}`, config);
        setInvoice(data);
      } catch (err) {
        if (!isPrintMode) {
          toast.error('Failed to fetch invoice');
          navigate('/invoices');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
  }, [id, navigate, isPrintMode, searchParams]);

  const hasPrinted = useRef(false);

  useEffect(() => {
    if (!loading && invoice && searchParams.get('print') === 'true' && !hasPrinted.current) {
      hasPrinted.current = true;
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [loading, invoice, searchParams]);

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading Invoice...</div>;
  if (!invoice) return <div style={{ padding: 40, textAlign: 'center' }}>Invoice not found</div>;

  return (
    <InvoiceTemplate 
      invoiceData={invoice} 
      isPrintMode={isPrintMode}
      onBack={() => window.history.length > 1 ? navigate(-1) : navigate('/invoices')}
    />
  );
}
