import React from "react";

const Mapping = () => {
  return (
    <div
      className="mapping-container"
      style={{
        backgroundImage: 'url("/picture/mapping.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      {/* Your mapping content goes here */}
      <div className="content">{/* Add your component content */}</div>
    </div>
  );
};

export default Mapping;
