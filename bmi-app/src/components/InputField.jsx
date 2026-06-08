export default function InputField({ label, id, unit, ...props }) {
  return (
    <div className="input-group">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input id={id} {...props} />
        {unit && <span className="input-unit">{unit}</span>}
      </div>
    </div>
  );
}
