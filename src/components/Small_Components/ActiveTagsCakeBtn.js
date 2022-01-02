const TagsCakeBtn = ({ Tags }) => {
  return (
    <>
      {Tags.map((ATC) => (
        <button key={ATC} className="shadow-sm btn-light ">
          {ATC}
        </button>
      ))}
    </>
  );
};

export default TagsCakeBtn;
