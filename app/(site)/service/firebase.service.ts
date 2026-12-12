"use client";
import app from "@/app/clientApp";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  query,
  addDoc,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";


const db = getFirestore(app);
const storage = getStorage(app);

export type VfrLocation = {
  id: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  youtubeLink: string;
};

/**
 * Get VFR locations from the `vfr` collection.
 */
export const getAllVfrLocations = async (): Promise<VfrLocation[]> => {
  const snapshot = await getDocs(collection(db, "vfr"));

  return snapshot.docs.flatMap((locationDoc) => {
    const data = locationDoc.data();
    const latitude = Number(data.latitude);
    const longitude = Number(data.longitude);

    if (
      typeof data.title !== "string" ||
      typeof data.description !== "string" ||
      typeof data.youtubeLink !== "string" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      console.warn(`Skipping invalid VFR location: ${locationDoc.id}`);
      return [];
    }

    return [{
      id: locationDoc.id,
      title: data.title,
      description: data.description,
      latitude,
      longitude,
      youtubeLink: data.youtubeLink,
    }];
  });
};

/**
 * 📰 Get the latest three articles
 */
export const createArticle = async (data: any) => {
  const docRef = await addDoc(collection(db, "articles"), data);
  return docRef.id;
};


export const getLatestThreeArticle = async (): Promise<any[]> => {
  const articlesRef = collection(db, "articles");
  const snapshot = await getDocs(articlesRef);

  return snapshot.docs.slice(0, 3).map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

/**
 * 📝 Get article details by ID
 */
export const getArticleDetails = async (
  articleId: string
): Promise<{ id: string;[key: string]: any } | null> => {
  const docRef = doc(db, "articles", articleId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  };
};

/**
 * 📋 Get all articles (sorted by createdAt if available)
 */
export const getAllArticles = async (): Promise<any[]> => {
  const articlesRef = collection(db, "articles");

  // Optional sorting if you store createdAt field
  const q = query(articlesRef);
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

/**
 * ✏️ Update an article by ID
 */
export const updateArticle = async (
  articleId: string,
  updatedData: any
): Promise<void> => {
  const articleRef = doc(db, "articles", articleId);

  await updateDoc(articleRef, {
    ...updatedData,
    updatedAt: new Date(), // optional: track last edit time
  });

  console.log(`✅ Article ${articleId} updated successfully`);
};

/**
 * 📸 Submit a new planespotting photo entry
 */
export const submitPhoto = async (data: {
  title: string;
  description: string;
  country: string;
  planeName: string;
  imageUrl: string; // URL from Firebase Storage
  userId: string; // from Firebase Auth or session
}) => {
  const submissionsRef = collection(db, "submissions");

  const docRef = await addDoc(submissionsRef, {
    ...data,
    likes_count: 0,
    createdAt: serverTimestamp(),
  });

  console.log(`✅ Photo submitted with ID: ${docRef.id}`);
  return docRef.id;
};


export const uploadPhotoAndSubmit = async (
  file: File,
  formData: {
    title: string;
    description: string;
    country: string;
    planeName: string;
  },
  userId: string
) => {
  try {
    // 1️⃣ Upload the file to Firebase Storage
    const storageRef = ref(storage, `competition_photos/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);

    // 2️⃣ Get the public download URL
    const downloadURL = await getDownloadURL(storageRef);

    // 3️⃣ Save submission data to Firestore
    const submissionData = {
      title: formData.title,
      description: formData.description,
      country: formData.country,
      planeName: formData.planeName,
      imageUrl: downloadURL,
      userId,
      likes_count: 0,
      createdAt: serverTimestamp(),
    };

    await addDoc(collection(db, "submissions"), submissionData);

    console.log("✅ Submission uploaded successfully!");
    return submissionData;
  } catch (error) {
    console.error("❌ Error uploading submission:", error);
    throw error;
  }
};

/**
 * 📦 Fetch product details by ID
 */
export const fetchProduct = async (productId: string): Promise<{
  title: string;
  title_thai: string;
  price: number;
  features: string[];
  features_thai: string[];
  images: string[];
  description: string;
  description_thai: string;
  youtubeLink: string;
} | null> => {
  try {
    const docRef = doc(db, "products", productId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.error(`Product ${productId} not found`);
      return null;
    }

    const data = docSnap.data();
    const images = [
      data.image_1 || data.image1,
      data.image_2 || data.image2,
      data.image_3 || data.image3,
      data.image_4 || data.image4,
      data.image_5 || data.image5,
    ].filter((image): image is string => typeof image === "string" && image.trim().length > 0);

    return {
      title: typeof data.title === "string" ? data.title : "",
      title_thai: typeof data.title_thai === "string" ? data.title_thai : "",
      price: data.price,
      features: Array.isArray(data.features) ? data.features : [],
      features_thai: Array.isArray(data.features_thai) ? data.features_thai : [],
      images,
      description: data.description || "",
      description_thai: typeof data.description_thai === "string" ? data.description_thai : "",
      youtubeLink: typeof data.youtubeLink === "string" ? data.youtubeLink : "",
    };
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
};

/**
 * 🛒 Get all products from `products` collection
 * Maps common image fields (image_1, image_2) into a convenience imageUrl field
 */
export const getAllProducts = async (): Promise<any[]> => {
  try {
    const productsRef = collection(db, "products");
    // Optionally sort by createdAt if you store it: const q = query(productsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(productsRef);
    const products = snapshot.docs.map((docSnap) => {
      const data: any = docSnap.data();
      const image_1 = data.image_1 || data.image1 || null;
      const image_2 = data.image_2 || data.image2 || null;
      const imageUrl = image_1 || image_2 || "";

      return {
        id: docSnap.id,
        title: data.title || "",
        description: data.description || "",
        price: typeof data.price === "number" ? data.price : Number(data.price || 0),
        image_1,
        image_2,
        imageUrl,
        ...data,
      };
    });

    return products.sort((first, second) => {
      const firstTime = first.createdAt?.toMillis?.() ?? new Date(first.createdAt || 0).getTime();
      const secondTime = second.createdAt?.toMillis?.() ?? new Date(second.createdAt || 0).getTime();
      return secondTime - firstTime;
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
};

export const submitJoyrideRequest = async (data: {
  name: string;
  email: string;
  notes?: string;
}) => {
  try {
    const docRef = await addDoc(collection(db, "joyride_requests"), {
      ...data,
      status: "pending", // 🔥 useful for tracking later
      createdAt: serverTimestamp(),
    });

    console.log(`✅ Joyride request submitted: ${docRef.id}`);
    return docRef.id;
  } catch (error) {
    console.error("❌ Error submitting joyride request:", error);
    throw error;
  }
};

/**
 * 🚁 Submit a new drone service request
 */
export const submitDroneRequest = async (data: {
  name: string;
  email: string;
  phone?: string;
  serviceType: string;
  preferredDate: string;
  location?: string;
  description?: string;
  budget?: string;
}) => {
  try {
    const docRef = await addDoc(collection(db, "drone_requests"), {
      ...data,
      status: "pending",
      createdAt: serverTimestamp(),
    });

    console.log(`✅ Drone service request submitted: ${docRef.id}`);
    return docRef.id;
  } catch (error) {
    console.error("❌ Error submitting drone service request:", error);
    throw error;
  }
};

/**
 * ✈️ Get all planes
 */
export const getAllPlanes = async (): Promise<any[]> => {
  const planesRef = collection(db, "planes");
  const snapshot = await getDocs(planesRef);
  const planes = snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      title: data.title,
      description: data.description || data["description "] || "", // Handle field name with space
      images: data.images || data["images "] || [], // Handle field name with space
      registrationNo: data.registrationNo || data["registrationNo "] || "", // Handle field name with space
      ...data, // Include any other fields
    };
  });
  console.log("All planes from Firestore:", planes);
  return planes;
};

/**
 * ✈️ Get plane details by ID
 */
export const getPlaneDetails = async (
  planeId: string
): Promise<{ id: string;[key: string]: any } | null> => {
  const docRef = doc(db, "planes", planeId);
  const docSnap = await getDoc(docRef);
  console.log("Plane details from Firestore:", docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    title: data.title,
    description: data.description || data["description "] || "",
    images: data.images || data["images "] || [],
    registrationNo: data.registrationNo || data["registrationNo "] || "",
    ...data,
  };
};