const states = {
  active: ['In stock', ''],
  low_stock: ['Low stock', 'tag-warning'],
  out_of_stock: ['Out of stock', 'tag-error'],
};

const StockTag = ({ status }) => {
  const [label, tone] = states[status] || states.active;
  return <span className={`tag ${tone}`}>{label}</span>;
};

export default StockTag;
