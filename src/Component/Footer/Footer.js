import { FaFacebook } from "react-icons/fa";
import { FaInstagram } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import { FaMobileAlt } from "react-icons/fa";

import FooterImage from "../../assest/website/footer.jpg";
import logo from "../../assest/logo.png";
import { NavLink } from "react-router-dom";

const footerImg = {
  backgroundImage: `url(${FooterImage})`,
  backgroundPosition: "center bottom",
  backgroundRepeat: "no-repeat",
  backgroundSize: "cover",
  height: "100%",
  width: "100%",
};

const footerLinks = [
  {
    title: "Trang chủ",
    path: "/",
  },
  
  {
    title: "Giới thiệu",
    path: "/introduce",
  },
  {
    title: "Tin tức",
    path: "/posts",
  },
 
];
function Footer() {
  return (
    <div>
      <div className="text-white  pb-44" style={footerImg}>
        <div className="container">
          <div
            className="grid md:grid-cols-3 pt-5 justify-start  sm:justify-items-center "
            data-aos="zoom-in"
          >
            <div className="py-3 sm:py-8">
              <h1 className="sm:text-3xl text-xl font-bold sm:text-left text-justify mb-3 flex items-center gap-3">
                <img src={logo} alt="logo" className="max-w-[50px]"></img>
                ShopTamLinh
              </h1>
              <p>
                ShopTamLinh là thương hiệu chuyên về các sản phẩm về tiên tượng,
                tôn tượng, thánh tượng của chư Thánh, Chư Thần, Chư Tiên, Chư
                Phật. Ngoài ra, ShopTamLinh còn cung cấp các sản phẩm về đồ thờ
                cúng, dịch vụ thờ cúng, tâm linh...
              </p>
            </div>

            <div className="py-3 sm:py-8">
              <h1 className="sm:text-xl text-xl font-bold sm:text-left text-justify mb-3">
                Link
              </h1>

              <ul className="flex flex-col gap-3">
                {footerLinks.map((data) => (
                  <li key={data.title}>
                    <NavLink
                      to={data.path}
                      className="cursor-pointer hover:text-yellow-500 hover:translate-x-1 duration-300 text-gray-200 inline-block"
                    >
                      {data.title}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-3 mt-6">
                <a href="/" className="hover:text-yellow-400">
                  <FaInstagram className="text-3xl"></FaInstagram>
                </a>
                <a href="/" className="hover:text-yellow-400">
                  <FaFacebook className="text-3xl"></FaFacebook>
                </a>
                <a href="/" className="hover:text-yellow-400">
                  <FaLinkedin className="text-3xl"></FaLinkedin>
                </a>
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <div className="flex items-center gap-3 hover:cursor-pointer">
                  <MdLocationOn className="text-xl shrink-0"></MdLocationOn>
                  <p>37A Nguyễn Hữu Cảnh, Phường 22, Quận Bình Thạnh, Tp.HCM</p>
                </div>
                <div className="flex items-center gap-3">
                  <FaMobileAlt className="text-xl"></FaMobileAlt>
                  <a
                    className="hover:cursor-pointer hover:text-white"
                    href="tel:+84 917023265"
                  >
                    +84917023265
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Footer;
