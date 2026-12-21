import React from "react";
import { useParams } from "react-router-dom";

const ImageShow = () => {
  const { url: rawUrl } = useParams();
  // Only http(s) links are shown; anything else (javascript:, data:, ...) is ignored.
  let url = null;
  try {
    const parsed = new URL(rawUrl || "", window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") url = parsed.href;
  } catch (e) {
    url = null;
  }
  if (!url) return null;
  const fileExtension = new URL(url).pathname.split(".").pop().toLowerCase();

  const isImage =
    fileExtension === "jpg" ||
    fileExtension === "jpeg" ||
    fileExtension === "png" ||
    fileExtension === "gif";
  const isPdf = fileExtension === "pdf";

  return (
    <div>
      {isImage && (
        <img
          style={{ width: "90vw", height: "90vh", objectFit: "contain" }}
          src={url}
          alt="Image"
        />
      )}
      {isPdf && (
        <iframe
          src={url}
          style={{ width: "100vw", height: "100vh", border: "none" }}
          title="PDF Viewer"
          sandbox=""
        ></iframe>
      )}
    </div>
  );
};

export default ImageShow;

