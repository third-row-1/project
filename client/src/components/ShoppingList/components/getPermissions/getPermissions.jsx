export const getPermissions = (listType, role, item, userId) => {


  const isAdmin = role === "admin";


  const canEditList =
      ["current_week", "special"].includes(listType) &&
      ["admin", "member"].includes(role);


  const isOwnProduct =
      role === "member" &&
      !!userId &&
      item?.suggester === userId;


  const currentStatus = item?.statuses?.at(-1);


  const canEditItem =
      canEditList &&
      (isAdmin || 
          (isOwnProduct && currentStatus === "user_suggested"));


  return {
      canEditNotes: canEditItem,
      canRequestProduct: canEditList,
      canApproveProduct: canEditList && isAdmin,
      canChangeQuantity: canEditItem,
      canMarkInCart: canEditList && isAdmin,
      canDeleteProduct: canEditList && (isAdmin || isOwnProduct),
      canFinishCheckout: listType === "current_week" && isAdmin,
      showShoppingActions: listType !== "special",
  };
};