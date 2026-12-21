export const getPermissions = (listType, role) => {
    const isPreviousWeek = listType === "previous_week";
    const isAdmin = role === "admin";
  
    if (isPreviousWeek) {
      return {
        canEditNotes: false,
        canRequestProduct: false,
        canApproveProduct: false,
        canChangeQuantity: false,
        canMarkInCart: false,
        canDeleteProduct: false,
        canFinishCheckout: false,
      };
      
    }
  
    return {
      canEditNotes: true,
      canRequestProduct: true,
  
      canApproveProduct: isAdmin,
      canChangeQuantity: isAdmin,
      canMarkInCart: isAdmin,
      canDeleteProduct: isAdmin,
  
      canFinishCheckout:
        listType === "current_week" && isAdmin,
    };
  };