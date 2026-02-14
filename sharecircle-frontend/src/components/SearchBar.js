function SearchBar({ onSearch }) {
  return (
    <input
      type="text"
      placeholder="Search resources..."
      onChange={(e) => onSearch(e.target.value)}
    />
  );
}

export default SearchBar;
