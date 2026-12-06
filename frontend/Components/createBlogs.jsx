import axios from "axios";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import EditorjsList from "@editorjs/list";
import Underline from "@editorjs/underline";
import CodeTool from "@editorjs/code";
import Embed from "@editorjs/embed";
import Marker from "@editorjs/marker";
import RawTool from "@editorjs/raw";
import TextVariantTune from "@editorjs/text-variant-tune";
import ImageTool from "@editorjs/image";

function Blogdatas() {
  const editorjsref = useRef(null); //strictly prevent rerendering
  const { id } = useParams();
  const formdata = new FormData();
  const { token } = useSelector((slice) => slice.user);
  const { title, description, image, content, draft, tags } = useSelector(
    (slice) => slice.selectedblogslice,
  );
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/signin", { replace: true });
    }
  }, [token, navigate]);

  const [blogdata, setblogdata] = useState({
    title: "",
    description: "",
    image: null,
    content: null,
    tags: [],
    draft: false,
  });

  const [isloading, setisloading] = useState(false);
  // console.log(blogdata.tags)

  async function handlepostbutton(e) {
    e.preventDefault();
    setisloading(true);
    const editorcontent = await editorjsref.current.save();

    //    console.log("EDITOR CONTENT:", editorcontent);
    // console.log("EDITOR JSON:", JSON.stringify(editorcontent));
    formdata.append("title", blogdata.title);
    formdata.append("description", blogdata.description);
    formdata.append("image", blogdata.image);
    formdata.append("content", JSON.stringify(editorcontent));
    formdata.append("tags", JSON.stringify(blogdata.tags)); //bcz array is also a object
    formdata.append("draft", blogdata.draft);
    // console.log(blogdata.content);
    editorcontent?.blocks?.forEach((block) => {
      if (block.type === "image") {
        block.data.caption = block.data.caption
          .replace(/<br\s*\/?>/gi, "")
          .replace(/&nbsp;/gi, " ")
          .trim();
      }
      if (block.type == "image" && block.data.file?.image) {
        // console.log(block.data.file)
        formdata.append("content images", block.data.file.image);
      }
    });

    try {
      let res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/Blogs`,
        formdata,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      toast.success(res.data.message);
      navigate("/");
    } catch (err) {
      toast.error(err.response.data.message);
      //console.log(err.response);
    } finally {
      setisloading(false);
    }
  }

  async function handleupdatebutton(e) {
    e.preventDefault();
    setisloading(true);
    let formdata = new FormData();
    // console.log(blogdata.content.blocks);

    const editorcontent = await editorjsref.current.save();
    formdata.append("title", blogdata.title);
    formdata.append("description", blogdata.description);
    formdata.append("image", blogdata.image);
    formdata.append("content", JSON.stringify(editorcontent));
    formdata.append("tags", JSON.stringify(blogdata.tags)); //bcz array is also a object
    formdata.append("draft", blogdata.draft);
    let existingimage = [];
    editorcontent?.blocks?.forEach((block) => {
      if (block.type === "image") {
        block.data.caption = block.data.caption
          .replace(/<br\s*\/?>/gi, "")
          .replace(/&nbsp;/gi, " ")
          .trim();
      }
      if (block.type == "image") {
        if (block.data.file.image) {
          formdata.append("content images", block.data.file.image);
        } else {
          existingimage.push({
            url: block.data.file.url,
            imageid: block.data.file.imageid,
          });
        }
      }
    });
    formdata.append("existingimage", JSON.stringify(existingimage));
    try {
      let res = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/Blogs/` + id,
        formdata,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      // console.log(res)
      toast.success(res.data.message);
      // navigate("/");
    } catch (err) {
      console.log(err.response);
      toast.error(err.response.data.message);
    } finally {
      setisloading(false);
      navigate(-1);
    }
  }

  async function fetchblogbyid() {
    if (!id) {
      setblogdata({
        title: "",
        description: "",
        image: null,
        content: null,
        draft: false,
        tags: [],
      });
      return;
    }

    setblogdata({
      title: title || "",
      description: description || "",
      image: image || null,
      content: content ?? null,
      draft: draft ?? false,
      tags: tags ?? [],
    });
  }

  function initializeeditorjs() {
    editorjsref.current = new EditorJS({
      holder: "editor",
      placeholder: "write something...",
      data: id ? content || { blocks: [] } : { blocks: [] }, //edit wale btn pe click krne pe purna agar koi data content me hoga to wo render hojayega

      tools: {
        header: {
          class: Header,
          inlineToolbar: true,
          config: {
            placeholder: "Enter a header",
            levels: [2, 3, 4],
            defaultLevel: 3,
          },
        },
        List: {
          class: EditorjsList,
          inlineToolbar: true,
          config: {
            defaultStyle: "unordered",
          },
        },
        code: CodeTool,
        marker: Marker,
        underline: Underline,
        Embed: Embed,
        raw: RawTool,
        textVariant: TextVariantTune,
        image: {
          class: ImageTool,
          config: {
            uploader: {
              uploadByFile: async (image) => {
                // console.log(image)
                return {
                  success: 1,
                  file: {
                    image,
                    url: URL.createObjectURL(image),
                  },
                };
              },
            },
          },
        },
      },
      tunes: ["textVariant"],
      onChange: async () => {
        let data = await editorjsref.current.save();
        //console.log(data);
        setblogdata((blogdata) => ({ ...blogdata, content: data }));
      },
    });
  }

  function deletetag(index) {
    const updatedtags = blogdata?.tags.filter(
      (tag, tagindex) => tagindex != index,
    );
    setblogdata((prev) => ({ ...prev, tags: updatedtags }));
  }

  function handletagenter(e) {
    const tag = e.target.value.toLowerCase();
    if (e.code == "Space") {
      e.preventDefault();
      return;
    }
    if (e.code == "Enter" && blogdata?.tags?.includes(tag)) {
      e.preventDefault();
      toast.error("this tag is already added");
      return;
    }
    if (blogdata.tags.length >= 10) {
      toast.error("you can add upto 10 tags");
      return;
    }

    if (e.code == "Enter") {
      e.preventDefault();
      setblogdata((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
      e.target.value = "";
    }
  }

  useEffect(() => {
    fetchblogbyid();
  }, [id]);

  useEffect(() => {
    if (!token) return;

    if (editorjsref.current == null) {
      initializeeditorjs();
    }

    return () => {
      editorjsref.current.destroy();

      editorjsref.current = null;
    };
  }, [token]);

  if (isloading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-zinc-700 border-t-cyan-400 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-slate-50 flex justify-center items-center px-4 py-12">
      {/* Background Glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-pink-300/30 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-20 -right-32 w-96 h-96 bg-blue-300/30 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Main Card */}
      <form
        onSubmit={id ? handleupdatebutton : handlepostbutton}
        className="relative z-10 w-full max-w-5xl bg-white/80 backdrop-blur-xl border border-gray-200 shadow-xl rounded-3xl p-4 sm:p-6 md:p-10 flex flex-col gap-6 sm:gap-7"
      >
        {/* Heading */}
        <div className="text-center mb-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            {id ? "Edit Blog" : "Create Blog"}
          </h1>

          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            {id
              ? "Update your blog and make it even better."
              : "Share your thoughts with the world."}
          </p>
        </div>

        {/* Image */}

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">
            Cover Image
          </label>

          <label
            htmlFor="image"
            className="w-full sm:w-3/4 h-48 sm:h-56 md:h-64 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400 transition-all cursor-pointer overflow-hidden flex justify-center items-center"
          >
            {blogdata?.image ? (
              <img
                className="w-full h-full object-contain lg:object-fill"
                src={
                  typeof blogdata.image === "string"
                    ? blogdata.image
                    : URL.createObjectURL(blogdata.image)
                }
                alt="Blog preview"
              />
            ) : (
              <div className="text-center">
                <div className="text-4xl mb-3">📷</div>

                <p className="font-semibold text-gray-700">
                  Click to upload image
                </p>

                <p className="text-sm text-gray-400 mt-1">PNG, JPG or JPEG</p>
              </div>
            )}
          </label>

          <input
            id="image"
            type="file"
            // accept="image/png,image/jpeg,image/jpg"
            className="hidden"
            onChange={(e) =>
              setblogdata((prev) => ({
                ...prev,
                image: e.target.files[0],
              }))
            }
          />
        </div>

        <div className="w-full flex flex-col md:flex-row gap-5 md:gap-6">
          <div className="w-full md:w-[55%] flex flex-col gap-4">
            {/* Title */}
            <div className=" w-full flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Blog Title
              </label>

              <input
                type="text"
                placeholder="Enter your blog title..."
                className="w-full h-14 border border-gray-200 bg-gray-50 rounded-2xl px-5 outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                onChange={(e) =>
                  setblogdata((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                value={blogdata?.title}
              />
            </div>

            {/* Description */}
            <div className=" w-full flex flex-col gap-2">
              <label
                htmlFor="description"
                className="text-sm font-semibold text-gray-700"
              >
                Description
              </label>

              <textarea
                id="description"
                placeholder="Write something interesting..."
                className="w-full min-h-30 border border-gray-200 bg-gray-50 rounded-2xl px-5 py-4 outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none"
                onChange={(e) =>
                  setblogdata((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                value={blogdata?.description}
              />
            </div>

            <div className=" w-full flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Draft
              </label>

              <select
                className="border rounded-2xl h-10 outline-none"
                value={String(blogdata?.draft)}
                name=""
                id=""
                onChange={(e) => {
                  setblogdata((prev) => ({
                    ...prev,
                    draft: e.target.value == "true" ? true : false,
                  }));
                }}
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </div>
          </div>

          <div className="w-full md:w-[45%] flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">Tags</label>

            <input
              type="text"
              placeholder="Enter a tag"
              className="w-full h-14 border border-gray-200 bg-gray-50 rounded-2xl px-5 outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              onKeyDown={handletagenter}
            />
            <div className="w-full flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <p className="text-xs opacity-70">
                {" "}
                * Click on space bar or Enter to add tag
              </p>

              <p className="text-sm opacity-80">
                {10 - blogdata?.tags?.length} tags remaining
              </p>
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              {blogdata?.tags?.map((tag, index) => {
                return (
                  <div
                    key={index}
                    className="px-3.5 cursor-pointer py-1.5 rounded-full flex gap-3 bg-blue-100 text-blue-700 hover:text-white hover:bg-blue-600 text-sm font-medium"
                  >
                    #{tag}
                    <i
                      onClick={() => deletetag(index)}
                      className="fi mt-1  fi-sr-cross-circle"
                    ></i>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div id="editor" className="w-full min-w-0 overflow-hidden"></div>

        <div className="w-full flex justify-center items-center">
          {" "}
          {/* Submit */}
          <button
            type="submit"
            className="w-full sm:w-3/4 md:w-1/2 h-14 rounded-2xl bg-linear-to-r from-blue-600 to-indigo-600 text-white font-semibold text-lg shadow-lg shadow-blue-500/20 hover:scale-[1.01] hover:shadow-blue-500/30 active:scale-[0.99] transition-all"
          >
            {blogdata?.draft
              ? "Save as draft"
              : id
                ? "Update Blog"
                : "Publish Blog"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Blogdatas;
