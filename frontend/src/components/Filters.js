const Filters = ({ filters, onChange, onApply, onClear }) => {
  return (
    <form
      className="filters"
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      <div className="field wide">
        <label htmlFor="property-search">Search By Name Or Location</label>
        <input
          id="property-search"
          type="text"
          placeholder="Try: 3 BHK, Noida, Sector 62"
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
        />
      </div>
      <div className="field wide">
        <label>Listing Type</label>
        <div className="toggle-group">
          {[
            { label: "Rent", value: "rent" },
            { label: "Sale", value: "sale" }
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              className={filters.type === option.value ? "toggle active" : "toggle"}
              onClick={() => onChange("type", option.value)}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            className={filters.type ? "toggle" : "toggle active"}
            onClick={() => onChange("type", null)}
          >
            Any
          </button>
        </div>
      </div>
      <div className="field wide">
        <label>Price Range</label>
        <div className="range-values">
          <span>₹{Number(filters.minPrice).toLocaleString()}</span>
          <span>₹{Number(filters.maxPrice).toLocaleString()}</span>
        </div>
        <div className="range-sliders">
          <input
            type="range"
            min="0"
            max="10000000"
            step="50000"
            value={filters.minPrice}
            onChange={(event) => onChange("minPrice", event.target.value)}
          />
          <input
            type="range"
            min="0"
            max="10000000"
            step="50000"
            value={filters.maxPrice}
            onChange={(event) => onChange("maxPrice", event.target.value)}
          />
        </div>
      </div>
      <div className="filter-actions wide">
        <button
          type="submit"
          className="primary-button"
        >
          Search
        </button>
        <button type="button" className="secondary-button" onClick={onClear}>
          Clear
        </button>
      </div>
    </form>
  );
};

export default Filters;
