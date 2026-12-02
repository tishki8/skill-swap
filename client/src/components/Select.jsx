// A labelled dropdown for a list of enum values.
export default function Select({ label, options, placeholder, ...props }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input capitalize" {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
