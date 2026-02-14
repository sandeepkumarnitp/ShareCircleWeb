function CategoryFilter({ onFilter }) {
  const categories = [
    "All",
    "Books",
    "Electronics",
    "Tools",
    "Clothing",
    "Furniture",
    "Sports",
    "Music",
    "Art",
    "Vehicles",
    "Home & Garden",
    "Other",
  ];

  return (
    <select
      onChange={(e) => onFilter(e.target.value === "All" ? "" : e.target.value)}
    >
      {categories.map((category) => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </select>
  );
}

export default CategoryFilter;
