import { useLocation, useNavigate } from "react-router-dom";
import ShoppingList from "../../../../components/ShoppingList/ShoppingList";

export default function PreviousShoppingList() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const shoppingList = state?.shoppingList;

  if (!shoppingList) {
    return <p>לא נמצאה הרשימה המבוקשת.</p>;
  }

  return (
    <div dir="rtl">
      <button onClick={() => navigate(-1)}>
        חזרה לרשימות
      </button>

      <h1>{shoppingList.name}</h1>

      <ShoppingList
        key={shoppingList._id}
        list={shoppingList}
      />
    </div>
  );
}