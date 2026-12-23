// 'use client';

// import { generalSettings } from '@/config/general.config';
// import { useBranding } from '@/providers/branding-provider';
// import { Container } from '@/components/common/container';

// export function Footer() {
//   const currentYear = new Date().getFullYear();
//   const { branding } = useBranding();

//   return (
//     <footer className="footer brand-bg brand-text brand-border border-t">
//       <Container>
//         <div className="flex flex-col md:flex-row justify-center md:justify-between items-center gap-3 py-5">
//           <div className="flex order-2 md:order-1  gap-2 font-normal text-sm">
//             {/* <span className="text-muted-foreground">{currentYear} &copy;</span>
//             <a
//               href="/"
//               target="_blank"
//               className="text-secondary-foreground hover:text-primary"
//             >
//               Master
//             </a> */}

//             <span className="brand-text-muted">{currentYear} &copy;</span>
//             <a
//               href="/"
//               target="_blank"
//               className="brand-text flex items-center gap-2 hover:opacity-80"
//             >
//               {branding.smallSidebarLogo && (
//                 <img
//                   src={branding.smallSidebarLogo}
//                   alt=""
//                   className="h-4 w-auto object-contain"
//                 />
//               )}
//               Master
//             </a>
//           </div>
//           {/* <nav className="flex order-1 md:order-2 gap-4 font-normal text-sm text-muted-foreground">
//             <a
              
//               className="hover:text-primary"
//             >
//              Link
//             </a>
//             <a
             
//               className="hover:text-primary"
//             >
//               Link 2
//             </a>
//             <a
             
//               className="hover:text-primary"
//             >
//               Link 3
//             </a>
           
//           </nav> */}
//         </div>
//       </Container>
//     </footer>
//   );
// }

'use client';

import { generalSettings } from '@/config/general.config';
import { useBranding } from '@/providers/branding-provider';
import { Container } from '@/components/common/container';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { branding } = useBranding();
  const brandName = branding?.name || 'Master';

  return (
    <footer className="footer">
      <Container>
        <div className="flex flex-col md:flex-row justify-center md:justify-between items-center gap-3 py-5">
          <div className="flex order-2 md:order-1 gap-2 font-normal text-sm">
            <span className="text-muted-foreground">{currentYear} &copy;</span>
            <a
              href="/"
              target="_blank"
              className="text-secondary-foreground hover:text-primary"
            >
              {brandName}
            </a>
          </div>
          {/* <nav className="flex order-1 md:order-2 gap-4 font-normal text-sm text-muted-foreground">
            <a className="hover:text-primary">Link</a>
            <a className="hover:text-primary">Link 2</a>
            <a className="hover:text-primary">Link 3</a>
          </nav> */}
        </div>
      </Container>
    </footer>
  );
}