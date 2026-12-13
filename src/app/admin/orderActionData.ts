// Sipariş indirim kodları ve görev kayıtları demo deposu. Asıl kaynak API katmanıdır (`@/lib/api/orders`:
// `createOrderDiscountCode`, `createOrderTask`); bu dosya indirim kodları ve görev panosu ekranlarının okuduğu
// demo kayıtlarını aynı adla dışa açar.
export {
  readOrderDiscounts, saveOrderDiscount, updateOrderDiscount, deleteOrderDiscount, readOrderTasks, saveOrderTask,
  type OrderDiscount, type OrderTaskRecord as OrderTask,
} from "@/lib/api/demo/orders";
