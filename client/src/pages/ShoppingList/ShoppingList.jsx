import ReceiptUpload from '../../components/ReceiptUpload/ReceiptUpload.jsx';
import { useAuth } from '../../context/AuthContext';

const ShoppingList = () => {
  const { user } = useAuth();

  const householdId = user?.household;
  
  return (
    <div>
      ShoppingList
      {householdId && <ReceiptUpload householdId={householdId} />}
    </div>
  );
};

export default ShoppingList;