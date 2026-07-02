import useStore from '@/store';
import { BellIcon, ChevronDown, ShoppingCartIcon, SunIcon } from 'lucide-react';
import { Avatar, AvatarImage } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import vector from '../assets/SVG/Vector.svg';
import telegram from '../assets/SVG/telegram.svg';
import plus from '../assets/SVG/plus.svg';
import profile from '../assets/images/man.png';
import moon from '../assets/SVG/moon.svg';
import { SidebarTrigger } from './ui/sidebar';

const Navbar = () => {
  const theme = useStore((state) => state.theme || 'light');
  const toggleTheme = useStore((state) => state.toggleTheme);

  return (
    <header className="flex h-16 shrink-0 items-center  gap-2 transition-[width,height]  ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
      <div className="flex items-center justify-between gap-2  w-full">
        <div className="flex gap-2">
          <SidebarTrigger className="block md:hidden" />
          <div className="flex items-center text-black dark:text-white dark:bg-[#191B25] text-2xl font-semibold px-3 py-1 rounded-lg shadow-lg">
            <span className="mr-2">Server Time</span>
            <div className="flex items-center gap-1">
              <span className="font-bold dark:bg-[#20232C] rounded-lg text-lg shadow-md px-2 py-2">05</span>
              <span className="font-bold dark:bg-[#20232C] rounded-lg text-lg shadow-md px-2 py-2">00</span>
            </div>
          </div>
        </div>

        <div className="flex gap-1">
          {/* <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">Building Your Application</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Data Fetching</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb> */}
          <div className="md:flex items-center gap-2 hidden ">
            {/* Icons */}
            <div className="font-bold dark:bg-[#191B25] text-[#9E9FA0] rounded-lg text-lg shadow-md px-3 py-3">
              <ShoppingCartIcon className="w-6 h-6 cursor-pointer" />
            </div>

            <div className="font-bold dark:bg-[#191B25] text-[#9E9FA0] rounded-lg text-lg shadow-md px-3 py-3">
              <BellIcon className="w-6 h-6 cursor-pointer" />
            </div>
            <div className="font-bold bg-[#239CD7] text-[#ffffff] rounded-lg text-lg shadow-md px-3 py-3">
              <img src={telegram} className="w-6 h-6 cursor-pointer" />
            </div>
            <div className="font-bold bg-[#239CD7] text-[#ffffff] rounded-lg text-lg shadow-md px-3 py-3">
              <img src={vector} className="w-6 h-6 cursor-pointer" />
            </div>

            {/* Balance and Add Button */}
            <div className="flex items-center gap-2 dark:bg-[#20C114] bg-[#455DFF] px-3  rounded-lg">
              <p className="text-lg font-bold">
                <span className="bg-[#1FAC16] px-2 py-1.5 text-white rounded-full shadow-lg">$</span>{' '}
                <span className="text-white text-lg font-semibold drop-shadow-xl">34,230</span>
              </p>
              <button className=" text-[#3640F5] px-2 py-1 rounded-lg flex items-center justify-center">
                <img src={plus} className=" " />
              </button>
            </div>

            {/* Profile and Theme Toggle */}
            <div className="flex items-center gap-2">
              {/* Profile */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className="flex items-center gap-2 cursor-pointer dark:bg-[#191B25] px-4 py-1 rounded-lg shadow-lg">
                    <Avatar className="w-10 h-10 rounded-xl">
                      <AvatarImage src={profile} alt="Biggy's Avatar" />
                    </Avatar>
                    <span className="dark:text-white text-base font-semibold">Biggy</span>
                    <ChevronDown className="w-5 h-5 text-[#9E9FA0]" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48">
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <button
                onClick={toggleTheme}
                className="flex items-center justify-center px-3 py-3 dark:bg-[#191B25] rounded-lg shadow-lg"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <SunIcon className="w-5 h-5 text-yellow-400" />
                ) : (
                  <img src={moon} className="size-7 text-[#9E9FA0]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
